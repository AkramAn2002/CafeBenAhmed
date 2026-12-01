import { handle, HttpError, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { tableSchema } from "@/lib/validation";
import { Table } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(req, tableSchema.partial());
  await connectDB();
  const doc = await Table.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!doc) throw new HttpError(404, "Table introuvable.");
  return json(doc);
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();
  const doc = await Table.findByIdAndDelete(id);
  if (!doc) throw new HttpError(404, "Table introuvable.");
  return json({ ok: true });
});
