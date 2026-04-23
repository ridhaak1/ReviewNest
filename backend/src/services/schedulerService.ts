import cron from "node-cron";
import Business from "../models/Business";
import User from "../models/User";
import Review from "../models/Review";
import Alert from "../models/Alert";
import { sendReport } from "./emailService";
import { Types } from "mongoose";

/* ── Helper: build report data ── */
const buildReportData = async (
  businessId: Types.ObjectId,
  startDate: Date,
  period: string,
) => {
  const [totalReviews, avgResult, negativeCount, positiveCount, byPlatform] =
    await Promise.all([
      Review.countDocuments({ businessId, date: { $gte: startDate } }),
      Review.aggregate([
        { $match: { businessId, date: { $gte: startDate } } },
        { $group: { _id: null, avg: { $avg: "$rating" } } },
      ]),
      Review.countDocuments({
        businessId,
        date: { $gte: startDate },
        rating: { $lte: 2 },
      }),
      Review.countDocuments({
        businessId,
        date: { $gte: startDate },
        rating: { $gte: 4 },
      }),
      Review.aggregate([
        { $match: { businessId, date: { $gte: startDate } } },
        { $group: { _id: "$platform", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
    ]);

  return {
    period,
    totalReviews,
    avgRating: avgResult[0]?.avg ? parseFloat(avgResult[0].avg.toFixed(1)) : 0,
    negativeCount,
    positiveCount,
    topPlatform: byPlatform[0]?._id || "N/A",
  };
};

/* ── Weekly report — runs every Monday at 8 AM ── */
export const startWeeklyScheduler = () => {
  cron.schedule("0 8 * * 1", async () => {
    console.log("📊 Running weekly report...");
    const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const businesses = await Business.find();

    for (const business of businesses) {
      const user = await User.findById(business.userId);
      if (!user) continue;

      const reportData = await buildReportData(
        business._id,
        startDate,
        "Weekly",
      );

      if (reportData.totalReviews === 0) continue;

      await sendReport({
        businessName: business.name,
        toEmail: user.email,
        ...reportData,
      });

      await Alert.create({
        businessId: business._id,
        userId: user._id,
        type: "weekly_report",
        email: user.email,
        sentAt: new Date(),
      });

      console.log(`✅ Weekly report sent to ${user.email}`);
    }
  });
};

/* ── Monthly report — runs on the 1st of every month at 8 AM ── */
export const startMonthlyScheduler = () => {
  cron.schedule("0 8 1 * *", async () => {
    console.log("📊 Running monthly report...");
    const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const businesses = await Business.find();

    for (const business of businesses) {
      const user = await User.findById(business.userId);
      if (!user) continue;

      const reportData = await buildReportData(
        business._id,
        startDate,
        "Monthly",
      );

      if (reportData.totalReviews === 0) continue;

      await sendReport({
        businessName: business.name,
        toEmail: user.email,
        ...reportData,
      });

      await Alert.create({
        businessId: business._id,
        userId: user._id,
        type: "monthly_report",
        email: user.email,
        sentAt: new Date(),
      });

      console.log(`✅ Monthly report sent to ${user.email}`);
    }
  });
};
