import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { LocalizedSchema } from "./shared";

const CategorySchema = new Schema(
  {
    name: { type: LocalizedSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type CategoryDoc = InferSchemaType<typeof CategorySchema>;
export const Category: Model<CategoryDoc> = models.Category ?? model<CategoryDoc>("Category", CategorySchema);
