import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowRight, Clock, Camera, MapPin, MessageCircle, Phone, QrCode, ShoppingBag, Bell } from "lucide-react";
import { HeroCollage } from "@/components/landing/HeroCollage";
import { Intro } from "@/components/landing/Intro";
import { OpenStatus } from "@/components/landing/OpenStatus";
import { PromoBadge } from "@/components/landing/PromoBadge";
import { ThemeStyle } from "@/components/site/ThemeStyle";
import { ProductImage } from "@/components/ui/ProductImage";
import { TiltCard } from "@/components/ui/TiltCard";
import { landing } from "@/content/landing";
import { getProducts, getSettings } from "@/lib/data";
import { money, whatsappLink } from "@/lib/format";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-bg" />}>
      <Landing />
    </Suspense>
  );
}

async function Landing() {
  await connection();
  const [settings, featured, all] = await Promise.all([getSettings(), getProducts({ onlyFeatured: true }), getProducts()]);
  // Plat du jour = produit coché « Spécialité du jour » dans l'admin
  const special = all.find((p) => p.isSpecial && p.available);
  const L = landing;
  const wa = settings.whatsapp ? whatsappLink(settings.whatsapp, `Bonjour ${settings.name}, je souhaite passer une commande.`) : null;
  const insta = settings.instagram || L.instagram;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${settings.name} ${settings.address || ""} ${settings.city || ""}`.trim())}`;

  return (
    <>
      <ThemeStyle theme={settings.theme} />
      <Intro logo="/brand/logo-badge.svg" line={L.intro.line} from={L.intro.from} />
      {special && (
        <PromoBadge
          label={L.promo.label}
          name={special.name.fr}
          description={special.description.fr}
          image={special.image}
          price={money(Math.min(...special.variants.map((v) => v.price)), settings.currency)}
          until={L.promo.until}
          timeZone={L.hours.timeZone}
          href="/menu"
        />
      )}

      {/* ---------- En-tête ---------- */}
      <header className="sticky top-0 z-40 border-b border-line/60 bg-[color-mix(in_oklab,var(--bg)_82%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
          <Link href="/" aria-label={settings.name} className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={settings.logo || "/brand/logo-horizontal.svg"} alt={settings.name} className="h-11 w-auto" />
          </Link>
          <nav aria-label="Navigation principale" className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#creations" className="hover:text-accent">Nos créations</a>
            <Link href="/gateau" className="text-accent hover:underline">Gâteau sur mesure</Link>
            <a href="#incontournables" className="hover:text-accent">La carte</a>
            <a href="#a-table" className="hover:text-accent">À table</a>
            <a href="#infos" className="hover:text-accent">Nous trouver</a>
          </nav>
          <Link href="/menu" className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent">
            Voir le menu <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </header>

      <main className="overflow-x-clip">
        {/* ---------- Hero ---------- */}
        <section className="relative">
          <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_65%)]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-10 md:grid-cols-[1.05fr_1fr] md:px-8 md:pb-24 md:pt-16">
            <div className="flex flex-col gap-6">
              <OpenStatus {...L.hours} className="reveal w-fit rounded-full border border-line bg-card px-4 py-2 text-sm font-medium [animation-delay:2.7s]" />
              <p className="reveal text-xs font-bold uppercase tracking-[0.22em] text-accent [animation-delay:2.8s]">{L.hero.kicker}</p>
              <h1 className="reveal font-display text-[clamp(2.9rem,7vw,5.6rem)] font-medium leading-[0.98] tracking-tight [animation-delay:2.9s]">
                {L.hero.titleTop}
                <br />
                <em className="text-accent">{L.hero.titleAccent}</em>
                <br />
                {L.hero.titleBottom}
              </h1>
              <p className="reveal max-w-lg text-lg leading-relaxed text-muted [animation-delay:3.05s]">{L.hero.text}</p>
              <div className="reveal flex flex-wrap gap-3 pt-1 [animation-delay:3.2s]">
                <Link href="/menu" className="group inline-flex items-center gap-2 rounded-2xl bg-accent px-7 py-4 font-semibold text-white shadow-[0_18px_40px_-14px_var(--accent)] transition hover:-translate-y-0.5">
                  Découvrir la carte <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden />
                </Link>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-2xl border border-fg/15 bg-card px-7 py-4 font-semibold transition hover:border-accent hover:text-accent">
                    <MessageCircle size={18} aria-hidden /> Commander sur WhatsApp
                  </a>
                )}
              </div>
              <dl className="reveal mt-4 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6 [animation-delay:3.35s]">
                {[["7j/7", "de 07h à minuit"], ["100 %", "fait maison"], ["QR · NFC", "commande à table"]].map(([v, l]) => (
                  <div key={l}>
                    <dt className="font-display text-2xl font-semibold">{v}</dt>
                    <dd className="text-sm text-muted">{l}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <HeroCollage {...L.hero.photos} badge="/brand/logo-badge.svg" />
          </div>
        </section>

        {/* ---------- Bandeau défilant ---------- */}
        <div className="relative -rotate-1 bg-accent py-5 text-white shadow-lg" aria-hidden>
          <div className="marquee flex w-max gap-10 font-display text-2xl italic md:text-3xl">
            {[...L.marquee, ...L.marquee].map((w, i) => (
              <span key={i} className="flex items-center gap-10 whitespace-nowrap">
                {w} <span className="text-base not-italic opacity-70">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* ---------- Créations ---------- */}
        <section id="creations" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">Nos créations</p>
              <h2 className="mt-3 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight">
                Préparé ici, <em className="text-accent">ce matin.</em>
              </h2>
            </div>
            <p className="max-w-sm text-muted">Chaque douceur sort de notre cuisine à Ben Ahmed. Les photos sont les nôtres — ce que vous voyez, c’est ce que vous dégustez.</p>
          </div>
          <div className="grid auto-rows-[260px] gap-5 md:grid-cols-3 md:auto-rows-[300px]">
            {L.creations.map((c) => (
              <figure key={c.title} className={`group relative overflow-hidden rounded-[1.75rem] bg-card ${c.span}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.src} alt={c.title} loading="lazy" style={{ objectPosition: c.pos }} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-6 pt-20 text-white">
                  <span className="font-display text-2xl">{c.title}</span>
                  <span className="mt-1 block max-w-xs text-sm text-white/80">{c.text}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ---------- Gâteau sur mesure ---------- */}
        <section id="sur-mesure" className="scroll-mt-24 px-5 pb-24 md:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 overflow-hidden rounded-[2rem] bg-brand p-8 text-white md:flex-row md:items-center md:justify-between md:p-12">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/70">Nouveau · Gâteau sur mesure</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.2rem)] leading-tight">Composez votre gâteau, voyez-le en photo avant de commander.</h2>
              <p className="mt-3 text-white/80">Forme, étages, glaçage, décoration, message : vous choisissez, l&apos;atelier le réalise à la main.</p>
            </div>
            <Link href="/gateau" className="group inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[var(--bg)] px-7 py-4 font-semibold text-brand transition hover:-translate-y-0.5">
              Créer mon gâteau <ArrowRight size={18} aria-hidden className="transition group-hover:translate-x-1" />
            </Link>
          </div>
        </section>

        {/* ---------- Incontournables (depuis l'admin) ---------- */}
        {featured.length > 0 && (
          <section id="incontournables" className="scroll-mt-24 bg-card py-24">
            <div className="mx-auto max-w-7xl px-5 md:px-8">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">La carte</p>
                  <h2 className="mt-3 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight">Les incontournables</h2>
                </div>
                <Link href="/menu" className="inline-flex items-center gap-2 font-semibold text-accent hover:underline">
                  Toute la carte <ArrowRight size={18} aria-hidden />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featured.slice(0, 8).map((p) => (
                  <TiltCard key={p._id} className="overflow-hidden rounded-3xl border border-line bg-bg">
                    <ProductImage src={p.image} alt={p.name.fr} className="aspect-[4/3] w-full" />
                    <div className="flex items-end justify-between gap-3 p-5">
                      <div>
                        <div className="font-display text-lg font-semibold">{p.name.fr}</div>
                        {p.name.ar && <div dir="rtl" className="text-sm text-muted">{p.name.ar}</div>}
                      </div>
                      <span className="shrink-0 rounded-full bg-accent/10 px-3 py-1 text-sm font-bold text-accent">
                        {money(Math.min(...p.variants.map((v) => v.price)), settings.currency)}
                      </span>
                    </div>
                  </TiltCard>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ---------- À table ---------- */}
        <section id="a-table" className="scroll-mt-24 bg-brand text-[var(--bg)]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 md:grid-cols-2 md:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[color-mix(in_oklab,var(--accent)_55%,white)]">Sur place</p>
              <h2 className="mt-3 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight">
                Installez-vous,
                <br />
                <em className="text-[color-mix(in_oklab,var(--accent)_55%,white)]">on s’occupe du reste.</em>
              </h2>
              <ol className="mt-10 flex flex-col gap-6">
                {[
                  [QrCode, "Scannez la table", "QR code ou tag NFC : la carte de votre table s’ouvre, sans application."],
                  [ShoppingBag, "Commandez depuis votre téléphone", "Photos, prix, options — la commande part directement au comptoir."],
                  [Bell, "Appelez le serveur, demandez l’addition", "En un geste, sans lever la main."],
                ].map(([Icon, title, text], i) => {
                  const I = Icon as typeof QrCode;
                  return (
                    <li key={i} className="flex gap-5">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                        <I size={22} aria-hidden />
                      </span>
                      <span>
                        <span className="block text-lg font-semibold">{title as string}</span>
                        <span className="text-white/70">{text as string}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
              <Link href="/menu?table=1" className="mt-10 inline-flex items-center gap-2 rounded-2xl bg-[var(--bg)] px-6 py-3.5 font-semibold text-brand transition hover:-translate-y-0.5">
                Essayer le menu de la table 1 <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
            <div className="relative flex justify-center">
              <div aria-hidden className="absolute inset-0 m-auto h-80 w-80 rounded-full bg-accent/40 blur-3xl" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/screens/table.png" alt="Le menu de la table 07 sur un téléphone" loading="lazy" className="relative w-[300px] rotate-[-4deg] md:w-[340px]" />
            </div>
          </div>
        </section>

        {/* ---------- Infos ---------- */}
        <section id="infos" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-8">
          <div className="grid gap-10 md:grid-cols-[1fr_1.15fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">Nous trouver</p>
              <h2 className="mt-3 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight">
                Au cœur d’Al Islah, <em className="text-accent">Ben Ahmed.</em>
              </h2>
              <OpenStatus {...L.hours} className="mt-6 text-sm font-medium" />
              <div className="mt-8 flex flex-wrap gap-3">
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-2xl bg-accent px-6 py-3.5 font-semibold text-white">
                    <MessageCircle size={18} aria-hidden /> WhatsApp
                  </a>
                )}
                <a href={maps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-2xl border border-fg/15 px-6 py-3.5 font-semibold hover:border-accent hover:text-accent">
                  <MapPin size={18} aria-hidden /> Itinéraire
                </a>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [Clock, "Horaires", settings.openingHours || "7j/7 · 07h – 00h", null],
                [MapPin, "Adresse", [settings.address, settings.city].filter(Boolean).join(", ") || "Ben Ahmed", maps],
                [Phone, "Téléphone", settings.phone || "—", settings.phone ? `tel:${settings.phone.replace(/\s/g, "")}` : null],
                [Camera, "Instagram", `@${insta}`, `https://instagram.com/${insta}`],
              ].map(([Icon, label, value, href]) => {
                const I = Icon as typeof Clock;
                const inner = (
                  <>
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <I size={20} aria-hidden />
                    </span>
                    <span className="mt-5 block text-xs font-bold uppercase tracking-[0.14em] text-muted">{label as string}</span>
                    <span className="mt-1 block text-lg font-semibold">{value as string}</span>
                  </>
                );
                return href ? (
                  <a key={label as string} href={href as string} target={(href as string).startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="rounded-3xl border border-line bg-card p-6 transition hover:-translate-y-1 hover:border-accent">
                    {inner}
                  </a>
                ) : (
                  <div key={label as string} className="rounded-3xl border border-line bg-card p-6">{inner}</div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-fg text-[var(--bg)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-10 md:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-horizontal-clair.svg" alt={settings.name} className="h-12 w-auto" />
          <nav className="flex flex-wrap gap-6 text-sm text-white/70" aria-label="Pied de page">
            <Link href="/menu" className="hover:text-white">Menu</Link>
            <a href="#infos" className="hover:text-white">Contact</a>
            <a href={`https://instagram.com/${insta}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">Instagram</a>
          </nav>
          <span className="text-sm text-white/50">Site réalisé par Akram &amp; Salma</span>
        </div>
      </footer>
    </>
  );
}
