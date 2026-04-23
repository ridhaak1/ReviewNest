import mongoose, { Document, Schema } from "mongoose";

export type PlanType = "starter" | "growth" | "pro";
export type SubscriptionStatus = "trial" | "active" | "cancelled" | "past_due";

export interface ISubscription extends Document {
  /** One subscription per user — covers ALL their businesses */
  userId: mongoose.Types.ObjectId;
  plan: PlanType;
  status: SubscriptionStatus;
  trialEndsAt?: Date;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  cancelledAt?: Date;
  /** Stripe IDs — populated when payment is integrated */
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Single source of truth for plan limits.
 * Import this wherever you need to enforce or display plan limits.
 */
export const PLAN_LIMITS: Record<
  PlanType,
  {
    /** Max number of businesses the user can create */
    maxBusinesses: number;
    /** Max connected platforms per business */
    maxPlatforms: number;
    emailAlerts: boolean;
    label: string;
  }
> = {
  starter: {
    maxBusinesses: 1,
    maxPlatforms: 1,
    emailAlerts: false,
    label: "Starter",
  },
  growth: {
    maxBusinesses: 3,
    maxPlatforms: 3,
    emailAlerts: true,
    label: "Growth",
  },
  pro: {
    maxBusinesses: Infinity,
    maxPlatforms: Infinity,
    emailAlerts: true,
    label: "Pro",
  },
};

const SubscriptionSchema = new Schema<ISubscription>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // One subscription per user
    },
    plan: {
      type: String,
      enum: ["starter", "growth", "pro"] as PlanType[],
      default: "starter",
    },
    status: {
      type: String,
      enum: ["trial", "active", "cancelled", "past_due"] as SubscriptionStatus[],
      default: "trial",
    },
    trialEndsAt: { type: Date },
    currentPeriodStart: { type: Date },
    currentPeriodEnd: { type: Date },
    cancelledAt: { type: Date },
    stripeCustomerId: { type: String },
    stripeSubscriptionId: { type: String },
  },
  { timestamps: true },
);

export default mongoose.model<ISubscription>("Subscription", SubscriptionSchema);
