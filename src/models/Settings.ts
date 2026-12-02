import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { OptionalLocalizedSchema } from "./shared";

const SettingsSchema = new Schema(
  {
    name: { type: String, required: true, default: "Mon commerce" },
    tagline: { type: OptionalLocalizedSchema, default: () => ({ fr: "", ar: "" }) },
    logo: { type: String, default: "" },
    businessType: { type: String, enum: ["cafe", "traiteur", "restaurant"], default: "cafe" },
    whatsapp: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    openingHours: { type: String, default: "" },
    instagram: { type: String, default: "" },
    currency: { type: String, default: "DH" },
    deliveryFee: { type: Number, default: 0, min: 0 },
    freeDeliveryFrom: { type: Number, default: 0, min: 0 },
    minOrderNoticeHours: { type: Number, default: 0, min: 0 },
    theme: {
      primary: { type: String, default: "#4A443A" },
      accent: { type: String, default: "#437C79" },
      background: { type: String, default: "#FAF5EC" },
      foreground: { type: String, default: "#2F2B25" },
    },
    features: {
      tableService: { type: Boolean, default: true },
      ordering: { type: Boolean, default: true },
      delivery: { type: Boolean, default: true },
      arabic: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
);

export type SettingsDoc = InferSchemaType<typeof SettingsSchema>;
export const Settings: Model<SettingsDoc> = models.Settings ?? model<SettingsDoc>("Settings", SettingsSchema);
