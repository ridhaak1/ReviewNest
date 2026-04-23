import mongoose, { Document, Schema } from "mongoose";
import { PLATFORM_NAMES, type PlatformName } from "./Platform";

export type Sentiment = "positive" | "neutral" | "negative";

export interface IReview extends Document {
  businessId: mongoose.Types.ObjectId;
  platformId: mongoose.Types.ObjectId;

  /** Platform source — same enum as Platform.name */
  platform: PlatformName;

  /** Unique identifier on the source platform */
  externalId: string;

  /** Reviewer info */
  author: string;
  authorAvatarUrl?: string;

  /**
   * Normalized rating on a 1–5 scale.
   * Always use this field for display and comparisons.
   */
  rating: number;

  /**
   * Original rating as returned by the platform API.
   * Example: Booking.com returns 8.5 out of 10.
   */
  rawRating?: number;

  /** Denominator of the original rating scale (default: 5) */
  ratingScale?: number;

  /** Review body text */
  text: string;

  /** ISO 639-1 language code detected or returned by the API (e.g. "en", "nl", "fr") */
  language?: string;

  /** Like / helpful count — available on Facebook, Google, Yelp */
  likes?: number;

  /**
   * Derived from rating:
   *   rating >= 4 → "positive"
   *   rating === 3 → "neutral"
   *   rating <= 2 → "negative"
   * Computed automatically by pre-save hook.
   */
  sentiment: Sentiment;

  /** Shorthand boolean for quick negative-review queries / alerts */
  isNegative: boolean;

  /** Date the review was published on the source platform */
  date: Date;

  /** When ReviewNest fetched this review */
  fetchedAt: Date;

  /** Reply management */
  replied: boolean;
  replyText?: string;
  repliedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },
    platformId: {
      type: Schema.Types.ObjectId,
      ref: "Platform",
      required: true,
    },
    platform: { type: String, required: true, enum: PLATFORM_NAMES },
    externalId: { type: String, required: true },

    author: { type: String, required: true, trim: true, maxlength: 200 },
    authorAvatarUrl: { type: String },

    rating: { type: Number, required: true, min: 1, max: 5 },
    rawRating: { type: Number, min: 0 },
    ratingScale: { type: Number, default: 5, min: 1 },

    text: { type: String, default: "", maxlength: 5000 },
    language: { type: String, maxlength: 10 },
    likes: { type: Number, default: 0, min: 0 },

    sentiment: {
      type: String,
      enum: ["positive", "neutral", "negative"] as Sentiment[],
      default: "positive",
    },
    isNegative: { type: Boolean, default: false },

    date: { type: Date, required: true },
    fetchedAt: { type: Date, default: Date.now },

    replied: { type: Boolean, default: false },
    replyText: { type: String, maxlength: 2000 },
    repliedAt: { type: Date },
  },
  { timestamps: true },
);

/**
 * Auto-compute `sentiment` and `isNegative` from `rating` on every save.
 * This keeps the three fields always in sync — never set them manually.
 */
ReviewSchema.pre("save", function () {
  if (this.isModified("rating")) {
    if (this.rating >= 4) {
      this.sentiment = "positive";
      this.isNegative = false;
    } else if (this.rating === 3) {
      this.sentiment = "neutral";
      this.isNegative = false;
    } else {
      this.sentiment = "negative";
      this.isNegative = true;
    }
  }
});

// Prevent duplicate reviews from the same platform
ReviewSchema.index({ platformId: 1, externalId: 1 }, { unique: true });

// Most common query patterns
ReviewSchema.index({ businessId: 1, date: -1 });
ReviewSchema.index({ businessId: 1, sentiment: 1, date: -1 });
ReviewSchema.index({ businessId: 1, platform: 1, date: -1 });
ReviewSchema.index({ businessId: 1, isNegative: 1, date: -1 });

export default mongoose.model<IReview>("Review", ReviewSchema);
