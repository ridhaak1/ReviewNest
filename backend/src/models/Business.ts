import mongoose, { Document, Schema } from "mongoose";

export const BELGIAN_PROVINCES = [
  "Antwerpen",
  "Limburg",
  "Oost-Vlaanderen",
  "Vlaams-Brabant",
  "West-Vlaanderen",
  "Henegouwen",
  "Luik",
  "Luxemburg",
  "Namen",
  "Waals-Brabant",
  "Brussel",
] as const;

export type BelgianProvince = (typeof BELGIAN_PROVINCES)[number];

export type BusinessCategory =
  | "restaurant"
  | "salon"
  | "playground"
  | "retail"
  | "other";

export interface IBusiness extends Document {
  /** Owner — a user can have multiple businesses (agency / franchise use case) */
  userId: mongoose.Types.ObjectId;

  name: string;
  category: BusinessCategory;
  city: BelgianProvince;
  address?: string;
  website?: string;

  /** Belgian VAT number (BTW / TVA) */
  vat?: string;

  /** Soft-delete / deactivation — inactive businesses are hidden from dashboards */
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const BusinessSchema = new Schema<IBusiness>(
  {
    // No unique: true here — one user can own multiple businesses
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: {
      type: String,
      enum: ["restaurant", "salon", "playground", "retail", "other"],
      required: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      enum: BELGIAN_PROVINCES,
    },
    address: { type: String, trim: true, maxlength: 200 },
    website: { type: String, trim: true, maxlength: 200 },
    vat: { type: String, trim: true, maxlength: 50 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// A user cannot have two businesses with the same name
BusinessSchema.index({ userId: 1, name: 1 }, { unique: true });

// Fast lookup of all active businesses for a user
BusinessSchema.index({ userId: 1, isActive: 1 });

export default mongoose.model<IBusiness>("Business", BusinessSchema);
