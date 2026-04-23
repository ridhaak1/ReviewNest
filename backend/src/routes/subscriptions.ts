import { Router, Response } from "express";
import Subscription, { PLAN_LIMITS, PlanType } from "../models/Subscription";
import User from "../models/User";
import Platform from "../models/Platform";
import Business from "../models/Business";
import { protect, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(protect);

const VALID_PLANS: PlanType[] = ["starter", "growth", "pro"];

/**
 * Validates that downgrading to `plan` is safe:
 *  1. User does not have more businesses than the new plan allows.
 *  2. No individual business has more connected platforms than the new plan allows.
 *
 * Returns an error message string, or null if the downgrade is allowed.
 */
async function validateDowngrade(
  userId: string,
  plan: PlanType,
): Promise<string | null> {
  const limits = PLAN_LIMITS[plan];

  // ── Check max businesses ──────────────────────────────────────────────
  if (limits.maxBusinesses !== Infinity) {
    const bizCount = await Business.countDocuments({
      userId,
      isActive: { $ne: false },
    });
    if (bizCount > limits.maxBusinesses) {
      return (
        `You have ${bizCount} active business(es). ` +
        `The ${limits.label} plan allows ${limits.maxBusinesses}. ` +
        `Please remove some businesses first.`
      );
    }
  }

  // ── Check max platforms per business ─────────────────────────────────
  if (limits.maxPlatforms !== Infinity) {
    const businesses = await Business.find({ userId, isActive: true }).select(
      "_id name",
    );
    for (const biz of businesses) {
      const connectedCount = await Platform.countDocuments({
        businessId: biz._id,
        connected: true,
      });
      if (connectedCount > limits.maxPlatforms) {
        return (
          `"${biz.name}" has ${connectedCount} connected platform(s). ` +
          `The ${limits.label} plan allows ${limits.maxPlatforms} per business. ` +
          `Please disconnect some first.`
        );
      }
    }
  }

  return null; // downgrade is safe
}

/* ── GET /api/subscription ── current subscription + plan limits */
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user!._id });

    res.json({
      success: true,
      data: subscription,
      currentPlan: req.user!.plan,
      limits: PLAN_LIMITS[req.user!.plan],
      allPlans: PLAN_LIMITS,
    });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ── POST /api/subscription/activate ── activate a subscription plan */
router.post(
  "/activate",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { plan } = req.body;

      if (!plan || !VALID_PLANS.includes(plan)) {
        res.status(400).json({
          success: false,
          message: "Invalid plan. Must be starter, growth, or pro.",
        });
        return;
      }

      const error = await validateDowngrade(
        req.user!._id.toString(),
        plan as PlanType,
      );
      if (error) {
        res.status(409).json({ success: false, message: error });
        return;
      }

      const now = new Date();
      const periodEnd = new Date(now);
      periodEnd.setDate(periodEnd.getDate() + 30);

      const subscription = await Subscription.findOneAndUpdate(
        { userId: req.user!._id },
        {
          plan,
          status: "active",
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
          cancelledAt: undefined,
        },
        { new: true, upsert: true, setDefaultsOnInsert: true },
      );

      // Keep User.plan in sync (denormalized for fast middleware checks)
      await User.findByIdAndUpdate(req.user!._id, { plan });

      res.json({ success: true, data: subscription });
    } catch {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

/* ── POST /api/subscription/cancel ── cancel the active subscription */
router.post(
  "/cancel",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const subscription = await Subscription.findOneAndUpdate(
        { userId: req.user!._id, status: { $in: ["active", "trial"] } },
        { status: "cancelled", cancelledAt: new Date() },
        { new: true },
      );

      if (!subscription) {
        res.status(404).json({
          success: false,
          message: "No active subscription found",
        });
        return;
      }

      await User.findByIdAndUpdate(req.user!._id, { plan: "starter" });

      res.json({
        success: true,
        message:
          "Subscription cancelled. You have been moved to the Starter plan.",
        data: subscription,
      });
    } catch {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

/* ── PUT /api/subscription/plan ── switch to a different plan */
router.put(
  "/plan",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { plan } = req.body;

      if (!plan || !VALID_PLANS.includes(plan)) {
        res.status(400).json({ success: false, message: "Invalid plan" });
        return;
      }

      if (plan === req.user!.plan) {
        res
          .status(400)
          .json({ success: false, message: "Already on this plan" });
        return;
      }

      const error = await validateDowngrade(
        req.user!._id.toString(),
        plan as PlanType,
      );
      if (error) {
        res.status(409).json({ success: false, message: error });
        return;
      }

      const subscription = await Subscription.findOneAndUpdate(
        { userId: req.user!._id },
        { plan, status: "active" },
        { new: true },
      );

      await User.findByIdAndUpdate(req.user!._id, { plan });

      res.json({ success: true, data: subscription });
    } catch {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

export default router;
