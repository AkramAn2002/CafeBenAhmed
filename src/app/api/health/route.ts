import { connection } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";

/** Diagnostic sans secret : indique si les variables existent et pourquoi la base est injoignable. */
export async function GET() {
  await connection();
  const uri = process.env.MONGODB_URI ?? "";
  const env = {
    MONGODB_URI: uri ? "présente" : "absente",
    mongodbHost: uri.match(/@([^/?]+)/)?.[1] ?? null,
    databaseName: uri.match(/\.net\/([^?]*)/)?.[1] || "(aucune — ajouter /cafebenahmed après .mongodb.net)",
    AUTH_SECRET: (process.env.AUTH_SECRET?.length ?? 0) >= 16 ? "présente" : "absente ou trop courte",
    OPENAI_API_KEY: process.env.OPENAI_API_KEY ? "présente" : "absente (photo IA désactivée)",
  };
  try {
    await connectDB();
    return Response.json({ ok: true, db: mongoose.connection.readyState === 1 ? "connected" : "connecting", env });
  } catch (e) {
    const err = e as Error & { code?: string | number; codeName?: string };
    // On masque tout ce qui ressemble à une chaîne de connexion.
    const reason = `${err.name}: ${err.message}`.replace(/mongodb(\+srv)?:\/\/[^\s]+/g, "mongodb://***").slice(0, 300);
    return Response.json({ ok: false, db: "unreachable", reason, code: err.codeName ?? err.code ?? null, env }, { status: 503 });
  }
}
