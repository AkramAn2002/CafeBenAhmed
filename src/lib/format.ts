import type { Lang, Localized } from "./types";

export function t(value: Localized | undefined, lang: Lang): string {
  if (!value) return "";
  return (lang === "ar" && value.ar) || value.fr;
}

export function money(amount: number, currency = "DH"): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} ${currency}`;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function tableMenuUrl(table: number): string {
  return `${siteUrl()}/menu?table=${table}`;
}

/** Lien WhatsApp avec message prérempli. Sans numéro, WhatsApp demande le destinataire. */
export function whatsappLink(phone: string, message: string): string {
  const base = phone ? `https://wa.me/${phone}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}
