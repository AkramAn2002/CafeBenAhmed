import bcrypt from "bcryptjs";
import { z } from "zod";
import { handle, HttpError, json, parseBody, rateLimit } from "@/lib/api";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { loadDemoData } from "@/lib/demo";
import { User } from "@/models";

const setupSchema = z.object({
  name: z.string().trim().max(60).optional().default("Gérant"),
  email: z.email("Email invalide"),
  password: z.string().min(8, "8 caractères minimum").max(100),
  demo: z.boolean().optional().default(true),
});

/** Première mise en route : ne fonctionne que tant qu'aucun compte n'existe. */
export const POST = handle(async (req: Request) => {
  rateLimit(req, "setup", 5, 10 * 60_000);
  const body = await parseBody(req, setupSchema);
  await connectDB();
  if ((await User.countDocuments()) > 0) throw new HttpError(403, "Le site est déjà configuré. Connectez-vous.");
  const user = await User.create({
    email: body.email.toLowerCase(),
    name: body.name,
    passwordHash: await bcrypt.hash(body.password, 12),
    role: "owner",
  });
  const demoLoaded = body.demo ? await loadDemoData() : false;
  await setSessionCookie(await createSessionToken({ userId: String(user._id), email: user.email, role: "owner" }));
  return json({ ok: true, demoLoaded });
});
