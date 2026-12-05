import { handle, HttpError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { CakePreview } from "@/models/Cake";

/** Sert la photo générée (immuable : un id = une image). */
export const GET = handle(async (_req: Request, ctx: RouteContext<"/api/cake/preview/[id]">) => {
  const { id } = await ctx.params;
  if (!/^[a-f0-9]{24}$/.test(id)) throw new HttpError(404, "Introuvable.");
  await connectDB();
  const doc = await CakePreview.findById(id).select("image mime").lean();
  if (!doc) throw new HttpError(404, "Introuvable.");
  return new Response(new Uint8Array(doc.image as Buffer), {
    headers: { "Content-Type": doc.mime ?? "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
});
