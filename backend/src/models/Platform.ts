import mongoose, { Document, Schema } from "mongoose";
import { encrypt, decrypt } from "../utils/crypto";

// Exported so Review.ts and other models can share the same type
export const PLATFORM_NAMES = ["google", "facebook"] as const;

export type PlatformName = (typeof PLATFORM_NAMES)[number];

export interface IPlatform extends Document {
  businessId: mongoose.Types.ObjectId;
  name: PlatformName;
  connected: boolean;

  /** Google locationId / Facebook pageId / etc. */
  externalId?: string;

  /** OAuth tokens — stored encrypted, never returned by default (select: false) */
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;

  /** CSRF token used during OAuth flow — stored encrypted */
  oauthState?: string;

  /** Human-readable label for the connected account */
  accountLabel?: string;

  /**
   * externalId of the latest review we have fetched.
   * Used for delta sync — we only pull reviews newer than this.
   */
  lastReviewExternalId?: string;

  /** Sync metadata */
  reviewCount: number;
  lastSyncAt?: Date;
  lastSyncStatus?: "success" | "error";
  lastSyncError?: string;

  createdAt: Date;
  updatedAt: Date;
}

/** Mongoose setter/getter pair that transparently encrypts/decrypts a field */
const encryptedField = {
  set: (val: string): string => (val ? encrypt(val) : val),
  get: (val: string): string => (val ? decrypt(val) : val),
};

const PlatformSchema = new Schema<IPlatform>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },
    name: {
      type: String,
      enum: PLATFORM_NAMES,
      required: true,
    },
    connected: { type: Boolean, default: false },
    externalId: { type: String },

    // Encrypted at rest — never sent to client by default
    accessToken: { type: String, select: false, ...encryptedField },
    refreshToken: { type: String, select: false, ...encryptedField },
    oauthState: { type: String, select: false, ...encryptedField },

    tokenExpiresAt: { type: Date },
    accountLabel: { type: String, trim: true, maxlength: 100 },

    lastReviewExternalId: { type: String },

    reviewCount: { type: Number, default: 0, min: 0 },
    lastSyncAt: { type: Date },
    lastSyncStatus: { type: String, enum: ["success", "error"] },
    lastSyncError: { type: String, maxlength: 500 },
  },
  {
    timestamps: true,
    // Ensure getters (decrypt) run when calling .toObject() / .toJSON()
    toObject: { getters: true },
    toJSON: { getters: true },
  },
);

// One platform type per business — e.g. only one Google per business
PlatformSchema.index({ businessId: 1, name: 1 }, { unique: true });

export default mongoose.model<IPlatform>("Platform", PlatformSchema);
