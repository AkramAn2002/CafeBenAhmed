import { connection } from "next/server";
import { handle, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { productSchema } from "@/lib/validation";
import { Product } from "@/models";

export const GET = handle(async () => {
  await connection();
  await connectDB();
  return json(await Product.find().sort({ order: 1, createdAt: 1 }).lean());
});

export const POST = handle(async (req: Request) => {
  await requireAdmin();
  const data = await parseBody(req, productSchema);
  await connectDB();
  return json(await Product.create(data), 201);
});
