import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const OrderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    variant: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const OrderSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    items: { type: [OrderItemSchema], validate: (v: unknown[]) => v.length > 0 },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, default: "", trim: true },
    },
    mode: { type: String, enum: ["delivery", "pickup", "table"], required: true },
    table: { type: Number },
    date: { type: String, default: "" },
    slot: { type: String, default: "" },
    note: { type: String, default: "", trim: true },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["new", "confirmed", "ready", "delivered", "cancelled"], default: "new", index: true },
  },
  { timestamps: true },
);

export type OrderDoc = InferSchemaType<typeof OrderSchema>;
export const Order: Model<OrderDoc> = models.Order ?? model<OrderDoc>("Order", OrderSchema);
