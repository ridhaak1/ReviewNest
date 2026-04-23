import { Router, Response } from "express";
import Review from "../models/Review";
import Business from "../models/Business";
import Alert from "../models/Alert";
import { protect, AuthRequest } from "../middleware/auth";
import { SortOrder } from "mongoose";
import { checkAndSendNegativeAlert } from "../services/alertService";
import { Types } from "mongoose";

const router = Router();

// All routes require authentication
router.use(protect);

/* ── GET /api/reviews ── fetch all reviews with filters and pagination */
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const business = await Business.findOne({ userId: req.user!._id });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    const {
      platform,
      rating,
      replied,
      search,
      sort = "newest",
      page = "1",
      limit = "20",
    } = req.query;

    // Build the query filter from request params
    const filter: Record<string, unknown> = { businessId: business._id };

    if (platform && platform !== "all") filter.platform = platform;
    if (replied === "true") filter.replied = true;
    if (replied === "false") filter.replied = false;
    if (rating === "positive") filter.rating = { $gte: 4 };
    if (rating === "negative") filter.rating = { $lte: 2 };
    if (rating === "neutral") filter.rating = 3;
    if (search) {
      filter.$or = [
        { author: { $regex: search, $options: "i" } },
        { text: { $regex: search, $options: "i" } },
      ];
    }

    // Sort options mapping
    const sortMap: Record<string, Record<string, SortOrder>> = {
      newest: { date: -1 },
      oldest: { date: 1 },
      rating_desc: { rating: -1 },
      rating_asc: { rating: 1 },
    };
    const sortObj = sortMap[sort as string] || { date: -1 };

    // Pagination
    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [reviews, total] = await Promise.all([
      Review.find(filter).sort(sortObj).skip(skip).limit(limitNum),
      Review.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: reviews,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ── GET /api/reviews/stats ── aggregated stats for the dashboard */
router.get("/stats", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const business = await Business.findOne({ userId: req.user!._id });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    const businessId = business._id;

    const [
      totalReviews,
      avgRatingResult,
      negativeCount,
      repliedCount,
      byPlatform,
      byRating,
      recentWeek,
    ] = await Promise.all([
      // Total review count
      Review.countDocuments({ businessId }),

      // Overall average rating
      Review.aggregate([
        { $match: { businessId } },
        { $group: { _id: null, avg: { $avg: "$rating" } } },
      ]),

      // Negative reviews (rating ≤ 2)
      Review.countDocuments({ businessId, isNegative: true }),

      // Reviews that have been replied to
      Review.countDocuments({ businessId, replied: true }),

      // Breakdown by platform
      Review.aggregate([
        { $match: { businessId } },
        {
          $group: {
            _id: "$platform",
            count: { $sum: 1 },
            avgRating: { $avg: "$rating" },
          },
        },
      ]),

      // Breakdown by rating (1–5)
      Review.aggregate([
        { $match: { businessId } },
        { $group: { _id: "$rating", count: { $sum: 1 } } },
        { $sort: { _id: -1 } },
      ]),

      // Review activity for the last 7 days
      Review.aggregate([
        {
          $match: {
            businessId,
            date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            count: { $sum: 1 },
            avgRating: { $avg: "$rating" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const avgRating = avgRatingResult[0]?.avg
      ? parseFloat(avgRatingResult[0].avg.toFixed(1))
      : 0;

    res.json({
      success: true,
      data: {
        totalReviews,
        avgRating,
        negativeCount,
        repliedCount,
        responseRate:
          totalReviews > 0
            ? Math.round((repliedCount / totalReviews) * 100)
            : 0,
        byPlatform,
        byRating,
        recentWeek,
      },
    });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ── POST /api/reviews/:id/reply ── submit a reply to a review */
router.post(
  "/:id/reply",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { replyText } = req.body;

      if (!replyText?.trim()) {
        res
          .status(400)
          .json({ success: false, message: "Reply text is required" });
        return;
      }

      // Verify the review belongs to the authenticated user's business
      const business = await Business.findOne({ userId: req.user!._id });
      if (!business) {
        res.status(404).json({ success: false, message: "Business not found" });
        return;
      }

      const review = await Review.findOneAndUpdate(
        { _id: req.params.id, businessId: business._id },
        {
          replied: true,
          replyText: replyText.trim(),
          repliedAt: new Date(),
        },
        { new: true },
      );

      if (!review) {
        res.status(404).json({ success: false, message: "Review not found" });
        return;
      }

      res.json({ success: true, data: review });
    } catch {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

/* ── POST /api/reviews ── manually add a review (for testing) */
router.post("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const business = await Business.findOne({ userId: req.user!._id });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    const { platform, platformId, author, rating, text, date } = req.body;

    const review = await Review.create({
      businessId: business._id,
      platformId,
      platform,
      externalId: `manual_${Date.now()}`,
      author,
      rating,
      text,
      date: date || new Date(),
      isNegative: rating <= 2,
    });

    // Sends the email and records the alert in a single call
    if (review.isNegative) {
      await checkAndSendNegativeAlert(review._id as Types.ObjectId);
    }

    res.status(201).json({ success: true, data: review });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
