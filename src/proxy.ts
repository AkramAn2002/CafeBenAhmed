import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Vérification « optimiste » : sans session valide, /admin redirige vers /admin/login.
 * La vraie vérification est refaite dans chaque page admin et chaque route API protégée.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin/login") || pathname.startsWith("/admin/setup")) return NextResponse.next();
  const token = request.cookies.get("rp_session")?.value;
  const secret = process.env.AUTH_SECRET;
  if (token && secret) {
    try {
      await jwtVerify(token, new TextEncoder().encode(secret));
      return NextResponse.next();
    } catch {}
  }
  const url = request.nextUrl.clone();
  url.pathname = "/admin/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin/:path*"] };
