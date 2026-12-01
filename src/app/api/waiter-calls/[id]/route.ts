import { handle, HttpError, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { waiterCallUpdateSchema } from "@/lib/validation";
import { WaiterCall } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(req, waiterCallUpdateSchema);
  await connectDB();
  const doc = await WaiterCall.findByIdAndUpdate(id, data, { new: true });
  if (!doc) throw new HttpError(404, "Demande introuvable.");
  return json(doc);
});
