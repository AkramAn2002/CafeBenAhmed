import { connection } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    await connectDB();
    return Response.json({ ok: true, db: mongoose.connection.readyState === 1 ? "connected" : "connecting" });
  } catch {
    return Response.json({ ok: false, db: "unreachable" }, { status: 503 });
  }
}
