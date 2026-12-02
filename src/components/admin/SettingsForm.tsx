"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client-api";
import type { SettingsDTO } from "@/lib/types";
import { Check } from "./ProductsManager";
import { btnPrimary, Card, inputCls, PageTitle } from "./ui";

const PALETTES: { name: string; theme: SettingsDTO["theme"] }[] = [
  { name: "Délices Makroum", theme: { primary: "#4A443A", accent: "#437C79", background: "#FAF5EC", foreground: "#2F2B25" } },
  { name: "Café terracotta", theme: { primary: "#3B2418", accent: "#C9562F", background: "#FBF6EF", foreground: "#2A1F19" } },
];

export function SettingsForm({ initial }: { initial: SettingsDTO }) {
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<SettingsDTO>) => setS({ ...s, ...patch });
  const text = (key: keyof SettingsDTO, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      <input className={`${inputCls} font-normal`} value={String(s[key] ?? "")} onChange={(e) => set({ [key]: extra.type === "number" ? Number(e.target.value) : e.target.value })} {...extra} />
    </label>
  );

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const { _id, ...body } = s;
      void _id;
      await api("/api/settings", "PUT", body);
      setMsg({ ok: true, text: "Paramètres enregistrés." });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save}>
      <PageTitle title="Paramètres" subtitle="Identité, contact, couleurs et fonctionnalités du site." action={<button disabled={busy} className={btnPrimary}>{busy ? "…" : "Enregistrer"}</button>} />
      {msg && <p role="status" className={`mb-4 rounded-lg p-3 text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{msg.text}</p>}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <h2 className="font-display text-xl font-bold">Identité</h2>
          {text("name", "Nom de l'établissement", { required: true })}
          {text("logo", "Logo (lien https://… ou /brand/logo-horizontal.svg)", { placeholder: "/brand/logo-horizontal.svg" })}
          {s.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.logo} alt="Aperçu du logo" className="h-14 w-auto self-start rounded-lg border border-line bg-bg p-2" />
          )}
          <label className="flex flex-col gap-1 text-sm font-semibold">Type
            <select className={`${inputCls} font-normal`} value={s.businessType} onChange={(e) => set({ businessType: e.target.value as SettingsDTO["businessType"] })}>
              <option value="cafe">Café</option>
              <option value="restaurant">Restaurant</option>
              <option value="traiteur">Traiteur / pâtisserie</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">Slogan (français)<input className={`${inputCls} font-normal`} value={s.tagline.fr} onChange={(e) => set({ tagline: { ...s.tagline, fr: e.target.value } })} /></label>
          <label className="flex flex-col gap-1 text-sm font-semibold">Slogan (arabe)<input dir="rtl" className={`${inputCls} font-normal`} value={s.tagline.ar ?? ""} onChange={(e) => set({ tagline: { ...s.tagline, ar: e.target.value } })} /></label>
        </Card>
        <Card className="flex flex-col gap-3">
          <h2 className="font-display text-xl font-bold">Contact</h2>
          {text("whatsapp", "WhatsApp (ex. 2126XXXXXXXX)", { inputMode: "numeric" })}
          {text("phone", "Téléphone affiché")}
          {text("address", "Adresse")}
          {text("city", "Ville")}
          {text("openingHours", "Horaires")}
          {text("instagram", "Instagram")}
        </Card>
        <Card className="flex flex-col gap-3">
          <h2 className="font-display text-xl font-bold">Commande et livraison</h2>
          {text("currency", "Devise")}
          {text("deliveryFee", "Frais de livraison", { type: "number", min: 0 })}
          {text("freeDeliveryFrom", "Livraison offerte dès (0 = jamais)", { type: "number", min: 0 })}
          {text("minOrderNoticeHours", "Délai minimum de commande (heures)", { type: "number", min: 0 })}
        </Card>
        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold">Couleurs</h2>
            <div className="flex flex-wrap gap-2">
              {PALETTES.map((p) => (
                <button key={p.name} type="button" onClick={() => set({ theme: p.theme })} className="flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold hover:border-accent">
                  <span className="flex">
                    {Object.values(p.theme).map((c) => (
                      <span key={c} className="-ms-1 h-4 w-4 rounded-full border border-white first:ms-0" style={{ background: c }} />
                    ))}
                  </span>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {([["primary", "Principale"], ["accent", "Accent (boutons)"], ["background", "Fond"], ["foreground", "Texte"]] as const).map(([k, label]) => (
              <div key={k} className="flex items-center gap-3 text-sm font-semibold">
                <input type="color" aria-label={label} className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-line" value={s.theme[k]} onChange={(e) => set({ theme: { ...s.theme, [k]: e.target.value } })} />
                <label className="flex min-w-0 flex-1 flex-col gap-0.5">
                  {label}
                  <input
                    className="h-9 w-full rounded-lg border border-line bg-bg px-2 font-mono text-sm font-normal uppercase"
                    defaultValue={s.theme[k]}
                    key={s.theme[k]}
                    maxLength={7}
                    placeholder="#4A443A"
                    onBlur={(e) => {
                      const v = e.target.value.trim();
                      const hex = v.startsWith("#") ? v : `#${v}`;
                      if (/^#[0-9a-fA-F]{6}$/.test(hex)) set({ theme: { ...s.theme, [k]: hex.toUpperCase() } });
                      else e.target.value = s.theme[k];
                    }}
                  />
                </label>
              </div>
            ))}
          </div>
          {/* Aperçu immédiat avant enregistrement */}
          <div className="overflow-hidden rounded-xl border border-line" style={{ background: s.theme.background, color: s.theme.foreground }}>
            <div className="px-4 py-2 text-sm font-semibold text-white" style={{ background: s.theme.primary }}>{s.name || "Aperçu"}</div>
            <div className="flex items-center justify-between gap-3 p-4">
              <span className="text-sm">Texte du menu · 18 DH</span>
              <span className="rounded-lg px-3 py-1.5 text-sm font-semibold text-white" style={{ background: s.theme.accent }}>Commander</span>
            </div>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold">Fonctionnalités</h2>
          <Check label="Menu par table (QR / NFC) + appel serveur" checked={s.features.tableService} onChange={(v) => set({ features: { ...s.features, tableService: v } })} />
          <Check label="Panier et commande en ligne" checked={s.features.ordering} onChange={(v) => set({ features: { ...s.features, ordering: v } })} />
          <Check label="Livraison à domicile" checked={s.features.delivery} onChange={(v) => set({ features: { ...s.features, delivery: v } })} />
          <Check label="Version arabe (bouton FR / ع)" checked={s.features.arabic} onChange={(v) => set({ features: { ...s.features, arabic: v } })} />
        </Card>
      </div>
    </form>
  );
}
