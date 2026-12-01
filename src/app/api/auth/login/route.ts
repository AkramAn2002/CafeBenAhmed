import bcrypt from "bcryptjs";
import { handle, HttpError, json, parseBody, rateLimit } from "@/lib/api";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { loginSchema } from "@/lib/validation";
import { User } from "@/models";

export const POST = handle(async (req: Request) => {
  rateLimit(req, "login", 8, 10 * 60_000);
  const { email, password } = await parseBody(req, loginSchema);
  await connectDB();
  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !ok) throw new HttpError(401, "Email ou mot de passe incorrect.");
  await setSessionCookie(await createSessionToken({ userId: String(user._id), email: user.email, role: user.role }));
  return json({ ok: true });
});
