import Link from "next/link";
import type { SettingsDTO } from "@/lib/types";

export function SiteHeader({ settings }: { settings: SettingsDTO }) {
  const cta = settings.businessType === "traiteur" ? "Commander" : "Voir le menu";
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-[color-mix(in_oklab,var(--bg)_88%,transparent)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex items-center font-display text-2xl font-bold tracking-tight text-fg" aria-label={settings.name}>
          {settings.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={settings.logo} alt={settings.name} className="h-11 w-auto" />
          ) : (
            settings.name
          )}
        </Link>
        <nav className="flex items-center gap-2 sm:gap-5 text-sm font-medium" aria-label="Navigation principale">
          <a href="#incontournables" className="hidden sm:inline hover:text-accent">Incontournables</a>
          <a href="#infos" className="hidden sm:inline hover:text-accent">Infos pratiques</a>
          <Link href="/menu" className="rounded-full bg-brand px-4 py-2.5 text-white hover:opacity-90">
            {cta}
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ settings }: { settings: SettingsDTO }) {
  return (
    <footer className="mt-auto bg-brand text-[color-mix(in_oklab,white_80%,var(--brand))]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm">
        <span>
          <b className="text-white">{settings.name}</b>
          {settings.city ? ` · ${settings.city}` : ""}
        </span>
        <span>Site réalisé par Akram &amp; Salma</span>
      </div>
    </footer>
  );
}
