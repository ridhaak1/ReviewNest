import { Types } from "mongoose";
import Review from "../models/Review";
import Business from "../models/Business";
import User from "../models/User";
import Alert from "../models/Alert";
import { sendNegativeReviewAlert } from "./emailService";

export const checkAndSendNegativeAlert = async (
  reviewId: Types.ObjectId,
): Promise<void> => {
  try {
    const review = await Review.findById(reviewId);
    if (!review || !review.isNegative) return;

    const business = await Business.findById(review.businessId);
    if (!business) return;

    const user = await User.findById(business.userId);
    if (!user) return;

    // Skip if an alert for this review has already been sent
    const existing = await Alert.findOne({
      reviewId: review._id,
      type: "negative_review",
    });
    if (existing) return;

    // Send the email notification
    await sendNegativeReviewAlert({
      businessName: business.name,
      toEmail: user.email,
      author: review.author,
      platform: review.platform,
      rating: review.rating,
      text: review.text,
      date: new Date(review.date).toLocaleDateString("en-BE"),
    });

    // Record the alert in the database
    await Alert.create({
      businessId: business._id,
      userId: user._id,
      reviewId: review._id,
      type: "negative_review",
      email: user.email,
      sentAt: new Date(),
    });

    console.log(`🔔 Alert sent for review ${reviewId} to ${user.email}`);
  } catch (err) {
    console.error("Alert service error:", err);
  }
};
