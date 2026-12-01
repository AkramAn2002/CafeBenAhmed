import { handle, HttpError, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { categorySchema } from "@/lib/validation";
import { Category, Product } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(req, categorySchema.partial());
  await connectDB();
  const doc = await Category.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!doc) throw new HttpError(404, "Catégorie introuvable.");
  return json(doc);
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();
  const used = await Product.countDocuments({ category: id });
  if (used > 0) throw new HttpError(409, `Impossible : ${used} produit(s) utilisent cette catégorie.`);
  const doc = await Category.findByIdAndDelete(id);
  if (!doc) throw new HttpError(404, "Catégorie introuvable.");
  return json({ ok: true });
});
