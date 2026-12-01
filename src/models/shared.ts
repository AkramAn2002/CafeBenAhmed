import { Schema } from "mongoose";

/** Texte en français (obligatoire) et en arabe (optionnel). */
export const LocalizedSchema = new Schema(
  { fr: { type: String, required: true, trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);

/** Même structure mais facultative (slogan, description) : le français peut rester vide. */
export const OptionalLocalizedSchema = new Schema(
  { fr: { type: String, default: "", trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);
