"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client-api";
import type { SettingsDTO } from "@/lib/types";
import { Check } from "./ProductsManager";
import { btnPrimary, Card, inputCls, PageTitle } from "./ui";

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
          <h2 className="font-display text-xl font-bold">Couleurs</h2>
          <div className="grid grid-cols-2 gap-3">
            {([["primary", "Principale"], ["accent", "Accent"], ["background", "Fond"], ["foreground", "Texte"]] as const).map(([k, label]) => (
              <label key={k} className="flex items-center gap-3 text-sm font-semibold">
                <input type="color" className="h-11 w-14 cursor-pointer rounded-lg border border-line" value={s.theme[k]} onChange={(e) => set({ theme: { ...s.theme, [k]: e.target.value } })} />
                {label}
              </label>
            ))}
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
