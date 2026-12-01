import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Hero3D } from "@/components/three/Hero3D";
import { SiteFooter, SiteHeader } from "@/components/site/SiteHeader";
import { ThemeStyle } from "@/components/site/ThemeStyle";
import { ProductImage } from "@/components/ui/ProductImage";
import { TiltCard } from "@/components/ui/TiltCard";
import { getProducts, getSettings } from "@/lib/data";
import { money } from "@/lib/format";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  await connection();
  const [settings, featured] = await Promise.all([getSettings(), getProducts({ onlyFeatured: true })]);
  const isShop = settings.businessType === "traiteur";

  return (
    <>
      <ThemeStyle theme={settings.theme} />
      <SiteHeader settings={settings} />
      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-12 pt-10 md:grid-cols-2 md:pt-16">
          <div className="flex flex-col gap-5">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
              {settings.city || "Bienvenue"}
            </span>
            <h1 className="font-display text-5xl font-bold leading-[1.02] md:text-6xl text-balance">
              {settings.tagline.fr || settings.name}
            </h1>
            {settings.tagline.ar && (
              <p dir="rtl" className="font-arabic text-2xl text-muted">{settings.tagline.ar}</p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/menu" className="rounded-2xl bg-accent px-6 py-3.5 font-semibold text-white shadow-lg shadow-[color-mix(in_oklab,var(--accent)_30%,transparent)] hover:-translate-y-0.5 transition">
                {isShop ? "Commander maintenant" : "Découvrir le menu"}
              </Link>
              <a href="#infos" className="rounded-2xl border border-fg/20 px-6 py-3.5 font-semibold hover:bg-fg hover:text-bg transition">
                Nous trouver
              </a>
            </div>
          </div>
          <div className="aspect-square w-full max-w-[560px] justify-self-center">
            <Hero3D primary={settings.theme.primary} accent={settings.theme.accent} />
          </div>
        </section>

        {featured.length > 0 && (
          <section id="incontournables" className="bg-brand py-16 text-white">
            <div className="mx-auto max-w-6xl px-5">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-4xl font-bold">Les incontournables</h2>
                <Link href="/menu" className="rounded-xl bg-white px-5 py-3 font-semibold text-brand hover:opacity-90">
                  Tout le menu
                </Link>
              </div>
              <div className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(230px,1fr))]">
                {featured.slice(0, 8).map((p) => (
                  <TiltCard key={p._id} className="overflow-hidden rounded-3xl bg-white/10 backdrop-blur">
                    <ProductImage src={p.image} alt={p.name.fr} className="aspect-[4/3] w-full" />
                    <div className="flex flex-col gap-1 p-4">
                      <span className="font-semibold">{p.name.fr}</span>
                      {p.name.ar && <span dir="rtl" className="font-arabic text-sm opacity-80">{p.name.ar}</span>}
                      <span className="font-bold text-[color-mix(in_oklab,var(--accent)_45%,white)]">
                        {money(Math.min(...p.variants.map((v) => v.price)), settings.currency)}
                      </span>
                    </div>
                  </TiltCard>
                ))}
              </div>
            </div>
          </section>
        )}

        <section id="infos" className="mx-auto grid max-w-6xl gap-5 px-5 py-16 md:grid-cols-3">
          {[
            ["Horaires", settings.openingHours || "À compléter dans Paramètres"],
            ["Adresse", [settings.address, settings.city].filter(Boolean).join(", ") || "À compléter dans Paramètres"],
            ["Contact", settings.phone || settings.whatsapp || "À compléter dans Paramètres"],
          ].map(([title, value]) => (
            <div key={title} className="rounded-3xl border border-line bg-card p-6">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{title}</h3>
              <p className="mt-2 text-lg font-semibold">{value}</p>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}

function HomeSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 md:grid-cols-2" aria-busy="true">
      <div className="flex flex-col gap-4">
        <div className="h-4 w-24 rounded bg-line" />
        <div className="h-14 w-full rounded bg-line" />
        <div className="h-14 w-3/4 rounded bg-line" />
      </div>
      <div className="aspect-square rounded-[2rem] bg-line" />
    </div>
  );
}
