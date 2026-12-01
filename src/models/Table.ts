import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const TableSchema = new Schema(
  {
    number: { type: Number, required: true, unique: true, min: 1 },
    label: { type: String, default: "" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type TableDoc = InferSchemaType<typeof TableSchema>;
export const Table: Model<TableDoc> = models.Table ?? model<TableDoc>("Table", TableSchema);
