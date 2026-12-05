import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const CakeConfigSchema = new Schema(
  {
    shape: String,
    tiers: Number,
    flavor: String,
    sponge: String,
    filling: String,
    decos: { fruits: Boolean, perles: Boolean, fleurs: Boolean, macarons: Boolean, couronne: Boolean },
    message: String,
    persons: Number,
  },
  { _id: false },
);

/** Photo générée par IA. Les aperçus non commandés sont supprimés après 7 jours. */
const CakePreviewSchema = new Schema(
  {
    client: { type: String, required: true, index: true },
    config: { type: CakeConfigSchema, required: true },
    prompt: { type: String, required: true },
    image: { type: Buffer, required: true },
    mime: { type: String, default: "image/jpeg" },
    ordered: { type: Boolean, default: false },
  },
  { timestamps: true },
);
CakePreviewSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7 * 24 * 3600, partialFilterExpression: { ordered: false } });

const CakeOrderSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    config: { type: CakeConfigSchema, required: true },
    preview: { type: Schema.Types.ObjectId, ref: "CakePreview" },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, default: "", trim: true },
    },
    mode: { type: String, enum: ["pickup", "delivery"], required: true },
    date: { type: String, required: true },
    slot: { type: String, required: true },
    note: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, default: 0 },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["new", "accepted", "preparing", "ready", "done", "cancelled"], default: "new", index: true },
  },
  { timestamps: true },
);

export type CakePreviewDoc = InferSchemaType<typeof CakePreviewSchema>;
export type CakeOrderDoc = InferSchemaType<typeof CakeOrderSchema>;
export const CakePreview: Model<CakePreviewDoc> = models.CakePreview ?? model<CakePreviewDoc>("CakePreview", CakePreviewSchema);
export const CakeOrder: Model<CakeOrderDoc> = models.CakeOrder ?? model<CakeOrderDoc>("CakeOrder", CakeOrderSchema);
