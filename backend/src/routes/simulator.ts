import { Router, Response } from "express";
import mongoose from "mongoose";
import Review from "../models/Review";
import Business from "../models/Business";
import Platform from "../models/Platform";
import { protect, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(protect);

/** Auto-find or create a Platform document for the given platform name */
async function getOrCreatePlatform(
  businessId: mongoose.Types.ObjectId,
  platformName: "google" | "facebook",
): Promise<mongoose.Types.ObjectId> {
  let platform = await Platform.findOne({ businessId, name: platformName });
  if (!platform) {
    platform = await Platform.create({
      businessId,
      name: platformName,
      connected: false,
    });
  }
  return platform._id as mongoose.Types.ObjectId;
}

/* ── POST /api/simulator/review ── create a simulated review */
router.post("/review", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    const {
      platform = "google",
      author,
      rating,
      text,
      date,
      likes = 0,
      language = "en",
    } = req.body;

    if (!author?.trim()) {
      res.status(400).json({ success: false, message: "Author name is required" });
      return;
    }
    const ratingNum = parseInt(rating);
    if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
      res.status(400).json({ success: false, message: "Rating must be 1–5" });
      return;
    }
    if (!["google", "facebook"].includes(platform)) {
      res.status(400).json({ success: false, message: "Platform must be google or facebook" });
      return;
    }

    const platformId = await getOrCreatePlatform(
      business._id as mongoose.Types.ObjectId,
      platform,
    );

    const review = await Review.create({
      businessId: business._id,
      platformId,
      platform,
      externalId: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      author: author.trim(),
      rating: ratingNum,
      text: text?.trim() ?? "",
      date: date ? new Date(date) : new Date(),
      likes,
      language,
      fetchedAt: new Date(),
    });

    res.status(201).json({ success: true, data: review });
  } catch (err) {
    console.error("[Simulator] create error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ── GET /api/simulator/reviews ── fetch the last 50 simulated reviews */
router.get("/reviews", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    const reviews = await Review.find({
      businessId: business._id,
      externalId: /^sim_/,
    })
      .sort({ date: -1 })
      .limit(50);

    res.json({ success: true, data: reviews });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ── DELETE /api/simulator/reviews ── delete all simulated reviews */
router.delete("/reviews", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    const result = await Review.deleteMany({
      businessId: business._id,
      externalId: /^sim_/,
    });

    res.json({ success: true, deleted: result.deletedCount });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ── DELETE /api/simulator/review/:id ── delete a single simulated review */
router.delete("/review/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    await Review.findOneAndDelete({
      _id: req.params.id,
      businessId: business._id,
      externalId: /^sim_/,
    });

    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
