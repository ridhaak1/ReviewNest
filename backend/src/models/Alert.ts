import mongoose, { Document, Schema } from "mongoose";

export interface IAlert extends Document {
  businessId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  reviewId?: mongoose.Types.ObjectId;
  type: "negative_review" | "weekly_report" | "monthly_report" | "daily_digest";
  email: string;
  sentAt: Date;
  opened: boolean;
  createdAt: Date;
}

const AlertSchema = new Schema<IAlert>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reviewId: { type: Schema.Types.ObjectId, ref: "Review" },
    type: {
      type: String,
      enum: [
        "negative_review",
        "weekly_report",
        "monthly_report",
        "daily_digest",
      ],
      required: true,
    },
    email: { type: String, required: true },
    sentAt: { type: Date, default: Date.now },
    opened: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model<IAlert>("Alert", AlertSchema);
