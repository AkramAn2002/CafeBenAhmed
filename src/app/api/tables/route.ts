import { connection } from "next/server";
import { handle, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { tableSchema } from "@/lib/validation";
import { Table } from "@/models";

export const GET = handle(async () => {
  await connection();
  await requireAdmin();
  await connectDB();
  return json(await Table.find().sort({ number: 1 }).lean());
});

export const POST = handle(async (req: Request) => {
  await requireAdmin();
  const data = await parseBody(req, tableSchema);
  await connectDB();
  return json(await Table.create(data), 201);
});
