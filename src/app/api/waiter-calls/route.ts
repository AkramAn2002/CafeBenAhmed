import { connection } from "next/server";
import { handle, HttpError, json, parseBody, rateLimit, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { waiterCallSchema } from "@/lib/validation";
import { Settings, Table, WaiterCall } from "@/models";

export const GET = handle(async () => {
  await connection();
  await requireAdmin();
  await connectDB();
  return json(await WaiterCall.find({ status: "pending" }).sort({ createdAt: 1 }).lean());
});

export const POST = handle(async (req: Request) => {
  rateLimit(req, "waiter", 6);
  const data = await parseBody(req, waiterCallSchema);
  await connectDB();
  const settings = await Settings.findOne().lean();
  if (settings && !settings.features?.tableService) throw new HttpError(403, "Le service à table n'est pas activé.");
  const table = await Table.findOne({ number: data.table, active: true }).lean();
  if (!table) throw new HttpError(404, "Table inconnue.");
  // Évite les doublons : une seule demande en attente par table et par motif.
  const existing = await WaiterCall.findOne({ table: data.table, reason: data.reason, status: "pending" });
  return json(existing ?? (await WaiterCall.create(data)), existing ? 200 : 201);
});
