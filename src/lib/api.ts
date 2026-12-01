import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getSession, type Session } from "./auth";

export class HttpError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/** Lit et valide le corps JSON d'une requête avec un schéma zod. */
export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new HttpError(400, "Corps de requête JSON invalide.");
  }
  return schema.parse(raw);
}

export async function requireAdmin(): Promise<Session> {
  const session = await getSession();
  if (!session) throw new HttpError(401, "Non autorisé. Connectez-vous à l'espace admin.");
  return session;
}

/** Enveloppe une route API : gère les erreurs de validation, d'auth et les erreurs inattendues. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message, details: err.details }, err.status);
      if (err instanceof ZodError) return json({ error: "Données invalides.", details: err.issues }, 422);
      if (typeof err === "object" && err && "code" in err && (err as { code: number }).code === 11000)
        return json({ error: "Cette valeur existe déjà." }, 409);
      if (typeof err === "object" && err && "name" in err && (err as { name: string }).name === "CastError")
        return json({ error: "Identifiant invalide." }, 400);
      console.error(err);
      return json({ error: "Erreur serveur." }, 500);
    }
  };
}

/** Limiteur simple en mémoire (par instance) pour les routes publiques. */
const hits = new Map<string, { count: number; reset: number }>();
export function rateLimit(req: Request, key: string, limit = 10, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const id = `${key}:${ip}`;
  const now = Date.now();
  const entry = hits.get(id);
  if (!entry || entry.reset < now) {
    hits.set(id, { count: 1, reset: now + windowMs });
    return;
  }
  entry.count += 1;
  if (entry.count > limit) throw new HttpError(429, "Trop de requêtes. Réessayez dans un instant.");
}
