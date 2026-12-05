"use client";

import { Fragment, useState } from "react";
import {
  cakePrice, cakeSummary, DECOS, DEFAULT_CAKE, FILLINGS, FLAVORS, PARTS, SHAPES, SPONGES,
  type CakeConfig, type DecoKey, type Flavor, type Shape,
} from "@/lib/cake";
import { cakeSVG } from "@/lib/cake-svg";
import { money } from "@/lib/format";

type Step = "compose" | "generating" | "result" | "order" | "done";
type Preview = { id: string; url: string } | null;

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = Array.isArray(data.details) && data.details[0]?.message ? ` (${data.details[0].message})` : "";
    const err = new Error((data.error ?? "Erreur") + detail) as Error & { fallback?: boolean };
    err.fallback = Boolean(data.details?.fallback);
    throw err;
  }
  return data as T;
}

const chip = (on: boolean, multi = false) =>
  `inline-flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] px-3.5 text-sm font-semibold transition ${
    on ? (multi ? "border-accent bg-accent/10 text-accent" : "border-fg bg-fg text-white") : "border-line bg-card hover:border-muted"
  }`;

function Svg({ config, plate, className }: { config: CakeConfig; plate?: boolean; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: cakeSVG(config, { plate }) }} />;
}

function minDate() {
  return new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 10);
}

export function CakeConfigurator({ currency, deliveryFee }: { currency: string; deliveryFee: number }) {
  const [c, setC] = useState<CakeConfig>(DEFAULT_CAKE);
  const [step, setStep] = useState<Step>("compose");
  const [preview, setPreview] = useState<Preview>(null);
  const [previewFor, setPreviewFor] = useState<string>("");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState({ mode: "pickup" as "pickup" | "delivery", date: minDate(), slot: "17:00", name: "", phone: "", address: "", note: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ code: string; whatsappUrl: string } | null>(null);

  const set = (patch: Partial<CakeConfig>) => setC((x) => ({ ...x, ...patch }));
  const price = cakePrice(c);
  const total = price + (form.mode === "delivery" ? deliveryFee : 0);
  const sig = JSON.stringify(c);
  const photoValid = preview && previewFor === sig;

  const go = (s: Step) => {
    setStep(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const generate = async () => {
    setNotice("");
    if (photoValid) return go("result");
    go("generating");
    setLoaded(false);
    try {
      const r = await post<{ id: string; url: string; remaining: number }>("/api/cake/preview", c);
      setPreview({ id: r.id, url: r.url });
      setPreviewFor(sig);
      setRemaining(r.remaining);
    } catch (e) {
      const err = e as Error & { fallback?: boolean };
      setPreview(null);
      setNotice(err.fallback ? "La photo IA n'est pas disponible pour le moment : voici l'illustration de votre gâteau. L'atelier recevra tous vos choix." : err.message);
      if (!err.fallback) return go("compose");
    }
    go("result");
  };

  const order = async () => {
    setError("");
    if (form.name.trim().length < 2) return setError("Indiquez votre nom.");
    if (!/^(\+212|0)[5-7](\s?\d){8}$/.test(form.phone.trim())) return setError("Numéro marocain invalide (ex. 06 12 34 56 78).");
    if (form.date < minDate()) return setError("Choisissez une date au moins 48 h à l'avance.");
    if (form.mode === "delivery" && !form.address.trim()) return setError("Indiquez l'adresse de livraison.");
    setSending(true);
    try {
      const r = await post<{ code: string; whatsappUrl: string }>("/api/cake/orders", {
        config: c,
        previewId: photoValid ? preview!.id : undefined,
        customer: { name: form.name, phone: form.phone, address: form.address },
        mode: form.mode,
        date: form.date,
        slot: form.slot,
        note: form.note,
      });
      setDone(r);
      go("done");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  const steps = [["compose", "Composez"], ["result", "Aperçu"], ["order", "Commande"]] as const;
  const stepIdx = { compose: 0, generating: 1, result: 1, order: 2, done: 2 }[step];
  const field = "min-h-12 w-full rounded-xl border-[1.5px] border-line bg-bg px-3.5 text-base focus:border-accent focus:outline-none";
  const legend = "mb-2.5 text-xs font-bold tracking-[0.12em] text-muted";

  const photo = (small?: boolean) =>
    photoValid ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={preview!.url} alt="Photo générée de votre gâteau" onLoad={() => setLoaded(true)} className={`h-full w-full object-cover transition-opacity duration-700 ${loaded || small ? "opacity-100" : "opacity-0"}`} />
    ) : (
      <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_45%,#fff,#EFE4D3_70%)]">
        <Svg config={c} className="w-[86%]" />
      </div>
    );

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-bg pb-32">
      <nav aria-label="Étapes" className="flex items-center justify-center gap-2 py-4 text-sm font-semibold">
        {steps.map(([k, label], i) => (
          <span key={k} className="flex items-center gap-2">
            {i > 0 && <span className="h-px w-6 bg-line" />}
            <span className={`flex items-center gap-1.5 ${i <= stepIdx ? "text-fg" : "text-muted"}`}>
              <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs text-white ${i <= stepIdx ? "bg-accent" : "bg-line"}`}>{i + 1}</span>
              <span className={i === stepIdx ? "" : "hidden sm:inline"}>{label}</span>
            </span>
          </span>
        ))}
      </nav>

      {notice && step !== "result" && (
        <p role="alert" className="mx-auto mb-4 max-w-3xl rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">{notice}</p>
      )}

      {step === "compose" && (
        <div className="mx-auto grid max-w-6xl md:grid-cols-2">
          <div className="sticky top-16 z-10 flex flex-col items-center justify-center gap-3 border-b border-line bg-[radial-gradient(circle_at_50%_46%,#fff,#F3EADC_72%)] p-3 md:h-[calc(100vh-8rem)] md:rounded-3xl md:border-0">
            <span className="self-start text-[11px] font-bold tracking-[0.18em] text-accent">APERÇU EN DIRECT</span>
            <Svg config={c} className="w-[min(60vw,300px)] md:w-[min(100%,480px)]" />
          </div>
          <div className="px-5 py-6 md:px-8">
            <h1 className="font-display text-3xl font-semibold md:text-4xl">Créez votre gâteau</h1>
            <p className="mb-6 mt-1 text-sm text-muted">Choisissez, on vous montre le gâteau en photo. L&apos;atelier le réalise à la main.</p>

            <fieldset className="mb-5"><legend className={legend}>1 · FORME</legend>
              <div className="flex flex-wrap gap-2">{(Object.keys(SHAPES) as Shape[]).map((k) => (
                <button key={k} type="button" aria-pressed={c.shape === k} className={chip(c.shape === k)} onClick={() => set({ shape: k })}>{SHAPES[k]}</button>
              ))}</div>
            </fieldset>
            <fieldset className="mb-5"><legend className={legend}>2 · ÉTAGES</legend>
              <div className="flex flex-wrap gap-2">{[1, 2, 3].map((n) => (
                <button key={n} type="button" aria-pressed={c.tiers === n} className={chip(c.tiers === n)} onClick={() => set({ tiers: n })}>{n} étage{n > 1 ? "s" : ""}</button>
              ))}</div>
            </fieldset>
            <fieldset className="mb-5"><legend className={legend}>3 · GLAÇAGE</legend>
              <div className="flex flex-wrap gap-2">{(Object.keys(FLAVORS) as Flavor[]).map((k) => (
                <button key={k} type="button" aria-pressed={c.flavor === k} className={chip(c.flavor === k)} onClick={() => set({ flavor: k })}>
                  <span className="h-4 w-4 rounded-full border border-black/10" style={{ background: FLAVORS[k].body }} />{FLAVORS[k].label}
                </button>
              ))}</div>
            </fieldset>
            <div className="grid gap-x-5 sm:grid-cols-2">
              <fieldset className="mb-5"><legend className={legend}>4 · BISCUIT</legend>
                <div className="flex flex-wrap gap-2">{SPONGES.map((v) => (
                  <button key={v} type="button" aria-pressed={c.sponge === v} className={chip(c.sponge === v)} onClick={() => set({ sponge: v })}>{v}</button>
                ))}</div>
              </fieldset>
              <fieldset className="mb-5"><legend className={legend}>5 · GARNITURE</legend>
                <div className="flex flex-wrap gap-2">{FILLINGS.map((v) => (
                  <button key={v} type="button" aria-pressed={c.filling === v} className={chip(c.filling === v)} onClick={() => set({ filling: v })}>{v}</button>
                ))}</div>
              </fieldset>
            </div>
            <fieldset className="mb-5"><legend className={legend}>6 · DÉCORATION <span className="font-medium tracking-normal">(plusieurs choix)</span></legend>
              <div className="flex flex-wrap gap-2">{(Object.keys(DECOS) as DecoKey[]).map((k) => (
                <button key={k} type="button" aria-pressed={c.decos[k]} className={chip(c.decos[k], true)} onClick={() => set({ decos: { ...c.decos, [k]: !c.decos[k] } })}>
                  {c.decos[k] ? "✓" : "+"} {DECOS[k].label}
                </button>
              ))}</div>
            </fieldset>
            <div className="mb-5">
              <label htmlFor="cake-msg" className={`block ${legend}`}>7 · MESSAGE SUR LE GÂTEAU</label>
              <input id="cake-msg" className={field} maxLength={28} value={c.message} placeholder="Ex. Joyeux anniversaire Salma" onChange={(e) => set({ message: e.target.value.replace(/[<>{}"\\]/g, "") })} />
              <p className="mt-1 text-right text-xs text-muted">{c.message.length}/28</p>
            </div>
            <fieldset className="mb-5"><legend className={legend}>8 · NOMBRE DE PARTS</legend>
              <div className="grid grid-cols-4 gap-2">{(Object.keys(PARTS).map(Number) as CakeConfig["persons"][]).map((n) => (
                <button key={n} type="button" aria-pressed={c.persons === n} className={`${chip(c.persons === n)} justify-center`} onClick={() => set({ persons: n })}>{n} parts</button>
              ))}</div>
            </fieldset>
          </div>
        </div>
      )}

      {step === "generating" && (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-6 text-center" aria-live="polite">
          <div className="relative h-40 w-40 animate-spin rounded-full bg-[conic-gradient(var(--accent),#F3BFC7,#D9B45A,var(--accent))] [animation-duration:2.4s] after:absolute after:inset-3 after:rounded-full after:bg-bg" aria-hidden />
          <h2 className="font-display text-2xl font-semibold">On prépare la photo de votre gâteau…</h2>
          <p className="max-w-sm text-sm text-muted">Cela prend 10 à 30 secondes. Ne fermez pas la page.</p>
        </div>
      )}

      {step === "result" && (
        <div className="mx-auto grid max-w-5xl items-start gap-6 px-5 md:grid-cols-[1.15fr_.85fr]">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-[#EFE4D3] shadow-[0_30px_60px_-30px_rgba(47,43,37,.45)]">
            {photoValid && !loaded && <div className="absolute inset-0 animate-pulse bg-line" aria-hidden />}
            {photo()}
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-accent">✓ Aperçu final</span>
            {photoValid && <span className="absolute bottom-3 right-3 rounded-lg bg-black/65 px-2.5 py-1.5 text-[11px] text-white">Photo générée par IA · inspiration</span>}
          </div>
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="mb-3 font-display text-2xl font-semibold">Votre création</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              {cakeSummary(c).map(([k, v]) => (<Fragment key={k}><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></Fragment>))}
            </dl>
            {notice && <p className="mt-4 rounded-xl bg-bg px-3 py-2.5 text-sm">{notice}</p>}
            <p className="mt-4 text-xs leading-relaxed text-muted">
              {photoValid ? "Photo d'inspiration générée par IA à partir de vos choix. " : ""}
              Votre gâteau est réalisé à la main par l&apos;atelier : de légères différences sont normales.
              {remaining !== null && <b> Aperçus restants aujourd&apos;hui : {remaining}.</b>}
            </p>
          </div>
        </div>
      )}

      {step === "order" && (
        <div className="mx-auto max-w-xl px-5">
          <div className="rounded-3xl border border-line bg-card p-5">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#EFE4D3]">{photo(true)}</div>
              <div>
                <h2 className="font-display text-2xl font-semibold">Finaliser la commande</h2>
                <p className="text-sm text-muted">{SHAPES[c.shape]} · {c.tiers} étage{c.tiers > 1 ? "s" : ""} · {FLAVORS[c.flavor].label} · {c.persons} parts</p>
              </div>
            </div>
            <div className="mt-5 grid gap-4">
              <div className="grid grid-cols-2 gap-2">
                {([["pickup", "Retrait en boutique", "Al Islah, Ben Ahmed"], ["delivery", "Livraison", deliveryFee ? `+${money(deliveryFee, currency)}` : "Ben Ahmed"]] as const).map(([k, t, s]) => (
                  <button key={k} type="button" aria-pressed={form.mode === k} onClick={() => setForm({ ...form, mode: k })}
                    className={`min-h-14 rounded-2xl border-[1.5px] px-4 py-2 text-left font-semibold ${form.mode === k ? "border-accent bg-accent/10 text-accent" : "border-line bg-card"}`}>
                    {t}<small className="block text-xs font-medium text-muted">{s}</small>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1.5 text-sm font-semibold text-muted">Date<input type="date" className={field} min={minDate()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
                <label className="grid gap-1.5 text-sm font-semibold text-muted">Heure
                  <select className={field} value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })}>
                    {["10:00", "12:00", "15:00", "17:00", "19:00", "21:00"].map((h) => <option key={h}>{h}</option>)}
                  </select>
                </label>
              </div>
              {form.mode === "delivery" && (
                <label className="grid gap-1.5 text-sm font-semibold text-muted">Adresse de livraison<input className={field} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Quartier, rue, repère" /></label>
              )}
              <label className="grid gap-1.5 text-sm font-semibold text-muted">Nom complet<input className={field} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="grid gap-1.5 text-sm font-semibold text-muted">Téléphone (WhatsApp)<input className={field} inputMode="tel" autoComplete="tel" placeholder="06 12 34 56 78" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
              <label className="grid gap-1.5 text-sm font-semibold text-muted">Remarque pour l&apos;atelier (facultatif)
                <textarea className={`${field} min-h-20 py-3`} maxLength={400} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Allergies, bougies, couleur précise…" />
              </label>
              <p role="alert" className="min-h-5 text-sm font-semibold text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {step === "done" && done && (
        <div className="mx-auto max-w-md px-5 py-8 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-accent text-4xl text-white">✓</div>
          <h2 className="font-display text-3xl font-semibold">Commande envoyée !</h2>
          <p className="mt-2 text-muted">L&apos;atelier a reçu votre création. Il vous contactera sur WhatsApp pour confirmer le prix et l&apos;acompte.</p>
          <p className="mx-auto my-5 inline-block rounded-xl border border-dashed border-accent bg-card px-4 py-2 font-bold tracking-widest">{done.code}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {done.whatsappUrl && <a href={done.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-2xl bg-accent px-5 font-semibold text-white">Envoyer aussi sur WhatsApp</a>}
            <button type="button" onClick={() => { setDone(null); setPreview(null); go("compose"); }} className="inline-flex min-h-12 items-center rounded-2xl border border-line bg-card px-5 font-semibold">Créer un autre gâteau</button>
          </div>
        </div>
      )}

      {step !== "generating" && step !== "done" && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3.5">
            <div className="flex-1">
              <small className="block text-xs text-muted">{step === "order" ? "Total indicatif · paiement au retrait" : "Prix indicatif · confirmé par l'atelier"}</small>
              <strong className="font-display text-2xl font-semibold">{money(step === "order" ? total : price, currency)}</strong>
            </div>
            {step === "compose" && <button type="button" onClick={generate} className="min-h-12 rounded-2xl bg-fg px-5 font-semibold text-white">{photoValid ? "Voir la photo →" : "✨ Voir en photo"}</button>}
            {step === "result" && (<>
              <button type="button" onClick={() => go("compose")} className="min-h-12 rounded-2xl border border-line bg-card px-4 font-semibold">Modifier</button>
              <button type="button" onClick={() => go("order")} className="min-h-12 rounded-2xl bg-accent px-5 font-semibold text-white">Commander →</button>
            </>)}
            {step === "order" && (<>
              <button type="button" onClick={() => go("result")} className="min-h-12 rounded-2xl border border-line bg-card px-4 font-semibold">Retour</button>
              <button type="button" disabled={sending} onClick={order} className="min-h-12 rounded-2xl bg-accent px-5 font-semibold text-white disabled:opacity-50">{sending ? "Envoi…" : "Confirmer"}</button>
            </>)}
          </div>
        </div>
      )}
    </main>
  );
}
