import { handle, HttpError, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { productSchema } from "@/lib/validation";
import { Product } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(req, productSchema.partial());
  await connectDB();
  const doc = await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!doc) throw new HttpError(404, "Produit introuvable.");
  return json(doc);
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();
  const doc = await Product.findByIdAndDelete(id);
  if (!doc) throw new HttpError(404, "Produit introuvable.");
  return json({ ok: true });
});
