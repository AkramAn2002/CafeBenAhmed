import type { Lang, Localized } from "./types";

export function t(value: Localized | undefined, lang: Lang): string {
  if (!value) return "";
  return (lang === "ar" && value.ar) || value.fr;
}

export function money(amount: number, currency = "DH"): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} ${currency}`;
}

export function siteUrl(): string {
  // Ordre : variable SITE_URL / NEXT_PUBLIC_SITE_URL, puis l'adresse fournie automatiquement par Vercel, puis le local.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url =
    process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/$/, "");
}

export function tableMenuUrl(table: number): string {
  return `${siteUrl()}/menu?table=${table}`;
}

/** Lien WhatsApp avec message prérempli. Sans numéro, WhatsApp demande le destinataire. */
export function whatsappLink(phone: string, message: string): string {
  const base = phone ? `https://wa.me/${phone}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}
