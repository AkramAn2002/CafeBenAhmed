import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const WaiterCallSchema = new Schema(
  {
    table: { type: Number, required: true, min: 1 },
    reason: { type: String, enum: ["order", "bill", "other"], default: "order" },
    status: { type: String, enum: ["pending", "done"], default: "pending", index: true },
  },
  { timestamps: true },
);

export type WaiterCallDoc = InferSchemaType<typeof WaiterCallSchema>;
export const WaiterCall: Model<WaiterCallDoc> = models.WaiterCall ?? model<WaiterCallDoc>("WaiterCall", WaiterCallSchema);
