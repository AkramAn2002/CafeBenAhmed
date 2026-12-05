import { z } from "zod";
import { handle, HttpError, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { CakeOrder } from "@/models/Cake";

const patchSchema = z.object({ status: z.enum(["new", "accepted", "preparing", "ready", "done", "cancelled"]) });

export const PATCH = handle(async (req: Request, ctx: RouteContext<"/api/cake/orders/[id]">) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const { status } = await parseBody(req, patchSchema);
  await connectDB();
  const order = await CakeOrder.findByIdAndUpdate(id, { status }, { new: true }).lean();
  if (!order) throw new HttpError(404, "Commande introuvable.");
  return json(order);
});
