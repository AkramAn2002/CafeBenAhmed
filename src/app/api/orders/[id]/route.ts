import { handle, HttpError, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { orderStatusSchema } from "@/lib/validation";
import { Order } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(req, orderStatusSchema);
  await connectDB();
  const doc = await Order.findByIdAndUpdate(id, data, { new: true });
  if (!doc) throw new HttpError(404, "Commande introuvable.");
  return json(doc);
});
