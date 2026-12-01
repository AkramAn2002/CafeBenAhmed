import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { LocalizedSchema, OptionalLocalizedSchema } from "./shared";

const VariantSchema = new Schema(
  { label: { type: String, required: true, trim: true }, price: { type: Number, required: true, min: 0 } },
  { _id: false },
);

const ProductSchema = new Schema(
  {
    name: { type: LocalizedSchema, required: true },
    description: { type: OptionalLocalizedSchema, default: () => ({ fr: "", ar: "" }) },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    image: { type: String, default: "" },
    /** Formats et prix : « 6 parts », « 1 kg », « Verre »… Au moins un. */
    variants: { type: [VariantSchema], validate: (v: unknown[]) => v.length > 0 },
    available: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    isSpecial: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type ProductDoc = InferSchemaType<typeof ProductSchema>;
export const Product: Model<ProductDoc> = models.Product ?? model<ProductDoc>("Product", ProductSchema);
