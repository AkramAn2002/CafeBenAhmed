import { createHash } from "node:crypto";
import { handle, HttpError, json, parseBody, rateLimit } from "@/lib/api";
import { cakeConfigSchema, cakePrompt } from "@/lib/cake";
import { connectDB } from "@/lib/db";
import { CakePreview } from "@/models/Cake";

export const maxDuration = 60;

const PER_CLIENT = Number(process.env.CAKE_PREVIEWS_PER_DAY ?? 3);
const PER_DAY_TOTAL = Number(process.env.CAKE_PREVIEWS_TOTAL_PER_DAY ?? 150);

function clientId(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return createHash("sha256").update(`${ip}:${process.env.AUTH_SECRET ?? ""}`).digest("hex").slice(0, 32);
}

/** Génère une photo réaliste du gâteau composé (OpenAI Images). */
export const POST = handle(async (req: Request) => {
  rateLimit(req, "cake-preview", 4);
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new HttpError(503, "La photo IA n'est pas encore activée.", { fallback: true });

  const config = await parseBody(req, cakeConfigSchema);
  await connectDB();
  const client = clientId(req);
  const since = new Date(Date.now() - 24 * 3600 * 1000);
  const [mine, total] = await Promise.all([
    CakePreview.countDocuments({ client, createdAt: { $gte: since } }),
    CakePreview.countDocuments({ createdAt: { $gte: since } }),
  ]);
  if (mine >= PER_CLIENT) throw new HttpError(429, `Vous avez utilisé vos ${PER_CLIENT} aperçus du jour. Commandez avec cet aperçu ou appelez-nous.`);
  if (total >= PER_DAY_TOTAL) throw new HttpError(503, "Trop de demandes aujourd'hui, réessayez demain.", { fallback: true });

  const prompt = cakePrompt(config);
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2",
      prompt,
      n: 1,
      size: "1024x1024",
      quality: process.env.OPENAI_IMAGE_QUALITY || "medium",
      output_format: "jpeg",
      output_compression: 82,
    }),
    signal: AbortSignal.timeout(55_000),
  }).catch((e: unknown) => {
    console.error("OpenAI image error", e);
    throw new HttpError(502, "Le service photo ne répond pas. Réessayez.", { fallback: true });
  });
  const data = (await res.json().catch(() => ({}))) as { data?: { b64_json?: string }[]; error?: { message?: string; code?: string } };
  if (!res.ok || !data.data?.[0]?.b64_json) {
    console.error("OpenAI image error", res.status, data.error);
    const blocked = data.error?.code === "moderation_blocked";
    throw new HttpError(blocked ? 422 : 502, blocked ? "Ce message ne peut pas être utilisé. Modifiez-le." : "La photo n'a pas pu être générée. Réessayez.", { fallback: !blocked });
  }

  const doc = await CakePreview.create({ client, config, prompt, image: Buffer.from(data.data[0].b64_json, "base64") });
  return json({ id: String(doc._id), url: `/api/cake/preview/${doc._id}`, remaining: Math.max(0, PER_CLIENT - mine - 1) }, 201);
});
