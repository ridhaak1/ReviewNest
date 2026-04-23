import { Router, Response } from "express";
import Business, { BELGIAN_PROVINCES } from "../models/Business";
import Platform from "../models/Platform";
import { protect, AuthRequest } from "../middleware/auth";
import { PLAN_LIMITS } from "../models/Subscription";

const router = Router();
router.use(protect);

const VALID_PLATFORMS = ["google", "facebook"] as const;

/* ── GET /api/businesses/me ── business data + connected platforms */
router.get("/me", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const business = await Business.findOne({ userId: req.user!._id });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    const platforms = await Platform.find({ businessId: business._id }).select(
      "-accessToken -refreshToken -oauthState",
    );

    res.json({ success: true, data: { ...business.toObject(), platforms } });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ── PUT /api/businesses/me ── update business data */
router.put("/me", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, category, city, address, website, vat } = req.body;

    const VALID_CATEGORIES = ["restaurant", "salon", "playground", "retail", "other"];
    if (category && !VALID_CATEGORIES.includes(category)) {
      res.status(400).json({ success: false, message: "Invalid category" });
      return;
    }

    if (city && !BELGIAN_PROVINCES.includes(city)) {
      res.status(400).json({ success: false, message: "Please select a valid Belgian province" });
      return;
    }

    const business = await Business.findOneAndUpdate(
      { userId: req.user!._id },
      { name, category, city, address, website, vat },
      { new: true, runValidators: true },
    );

    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    res.json({ success: true, data: business });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ── GET /api/businesses/platforms ── list connected platforms */
router.get(
  "/platforms",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const business = await Business.findOne({ userId: req.user!._id });
      if (!business) {
        res.status(404).json({ success: false, message: "Business not found" });
        return;
      }

      const platforms = await Platform.find({
        businessId: business._id,
      }).select("-accessToken -refreshToken -oauthState");

      res.json({ success: true, data: platforms });
    } catch {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

/* ── POST /api/businesses/platforms ── connect a new platform */
router.post(
  "/platforms",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const business = await Business.findOne({ userId: req.user!._id });
      if (!business) {
        res.status(404).json({ success: false, message: "Business not found" });
        return;
      }

      const { name, externalId, accountLabel } = req.body;

      if (!name || !VALID_PLATFORMS.includes(name)) {
        res.status(400).json({ success: false, message: "Invalid platform name" });
        return;
      }

      // Enforce platform limit based on the user's plan
      const connectedCount = await Platform.countDocuments({
        businessId: business._id,
        connected: true,
      });
      const limit = PLAN_LIMITS[req.user!.plan].maxPlatforms;
      if (connectedCount >= limit) {
        res.status(403).json({
          success: false,
          message: `Your ${req.user!.plan} plan allows up to ${limit === Infinity ? "unlimited" : limit} platform(s). Upgrade to add more.`,
        });
        return;
      }

      const platform = await Platform.create({
        businessId: business._id,
        name,
        externalId,
        accountLabel,
        connected: true,
      });

      // Strip sensitive token fields before returning
      const safe = platform.toObject() as unknown as Record<string, unknown>;
      delete safe.accessToken;
      delete safe.refreshToken;
      delete safe.oauthState;

      res.status(201).json({ success: true, data: safe });
    } catch (err: unknown) {
      const mongoErr = err as { code?: number };
      if (mongoErr.code === 11000) {
        res.status(409).json({
          success: false,
          message: "This platform is already connected",
        });
        return;
      }
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

/* ── DELETE /api/businesses/platforms/:id ── remove a connected platform */
router.delete(
  "/platforms/:id",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const business = await Business.findOne({ userId: req.user!._id });
      if (!business) {
        res.status(404).json({ success: false, message: "Business not found" });
        return;
      }

      const platform = await Platform.findOneAndDelete({
        _id: req.params.id,
        businessId: business._id,
      });

      if (!platform) {
        res.status(404).json({ success: false, message: "Platform not found" });
        return;
      }

      res.json({ success: true, message: "Platform removed" });
    } catch {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

export default router;
