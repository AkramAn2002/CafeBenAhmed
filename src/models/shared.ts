import { Schema } from "mongoose";

/** Texte en français (obligatoire) et en arabe (optionnel). */
export const LocalizedSchema = new Schema(
  { fr: { type: String, required: true, trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);
