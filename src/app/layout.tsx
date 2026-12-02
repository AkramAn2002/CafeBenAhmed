import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Police des titres, fournie avec le projet (aucun appel réseau au build).
const lora = localFont({ src: "../fonts/Lora-Variable.ttf", variable: "--font-lora", weight: "400 700", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Délices Makroum — Café & salon de thé à Ben Ahmed", template: "%s · Délices Makroum" },
  description: "Menu digital, commande à table et livraison — Délices Makroum, Al Islah, Ben Ahmed. Ouvert 7j/7 de 07h à 00h.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4A443A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`h-full ${lora.variable}`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
