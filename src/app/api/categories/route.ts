import { connection } from "next/server";
import { handle, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { categorySchema } from "@/lib/validation";
import { Category } from "@/models";

export const GET = handle(async () => {
  await connection();
  await connectDB();
  return json(await Category.find().sort({ order: 1 }).lean());
});

export const POST = handle(async (req: Request) => {
  await requireAdmin();
  const data = await parseBody(req, categorySchema);
  await connectDB();
  return json(await Category.create(data), 201);
});
