"use client";

import { AnimatePresence, motion } from "motion/react";
import { Bell, Minus, Plus, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ProductImage } from "@/components/ui/ProductImage";
import { TiltCard } from "@/components/ui/TiltCard";
import { money, t } from "@/lib/format";
import { dict } from "@/lib/i18n";
import type { CategoryDTO, Lang, ProductDTO, SettingsDTO } from "@/lib/types";

type CartLine = { product: string; variant: string; price: number; quantity: number; name: ProductDTO["name"] };
type Sheet = null | "cart" | "checkout" | "done" | "waiter" | "waiterSent";
type Mode = "delivery" | "pickup" | "table";

type Props = { settings: SettingsDTO; categories: CategoryDTO[]; products: ProductDTO[]; table: number | null };

export function MenuClient({ settings, categories, products, table }: Props) {
  const [lang, setLang] = useState<Lang>("fr");
  const [cat, setCat] = useState<string>("all");
  const [selected, setSelected] = useState<ProductDTO | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [reason, setReason] = useState<"order" | "bill" | "other">("order");
  const L = dict(lang);
  const cur = settings.currency;

  const canOrder = settings.features.ordering || table !== null;
  const special = products.find((p) => p.isSpecial && p.available);
  const list = useMemo(() => products.filter((p) => cat === "all" || p.category === cat), [products, cat]);
  const count = cart.reduce((s, l) => s + l.quantity, 0);

  const add = (p: ProductDTO, variant = p.variants[0]) => {
    setCart((c) => {
      const i = c.findIndex((l) => l.product === p._id && l.variant === variant.label);
      if (i >= 0) return c.map((l, k) => (k === i ? { ...l, quantity: l.quantity + 1 } : l));
      return [...c, { product: p._id, variant: variant.label, price: variant.price, quantity: 1, name: p.name }];
    });
  };
  const changeQty = (i: number, d: number) =>
    setCart((c) => c.map((l, k) => (k === i ? { ...l, quantity: l.quantity + d } : l)).filter((l) => l.quantity > 0));

  const callWaiter = async (r: typeof reason) => {
    setReason(r);
    const res = await fetch("/api/waiter-calls", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ table, reason: r }) });
    setSheet(res.ok ? "waiterSent" : null);
    if (!res.ok) alert(L.error);
  };

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col bg-bg">
      {/* En-tête */}
      <header className="sticky top-0 z-20 flex flex-col gap-3 bg-brand px-5 pb-4 pt-5 text-white">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-[0.12em] text-white/70">
              {table ? `${L.table} ${table}` : L.menu}
            </span>
            <Link href="/" className="font-display text-2xl font-bold leading-tight">{settings.name}</Link>
          </div>
          {settings.features.arabic && (
            <div role="group" aria-label="Langue" className="flex rounded-full bg-white/10 p-1">
              {(["fr", "ar"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`h-9 min-w-11 rounded-full px-3 text-sm font-semibold transition ${lang === l ? "bg-white text-brand" : "text-white/80"}`}
                >
                  {l === "fr" ? "FR" : "ع"}
                </button>
              ))}
            </div>
          )}
        </div>
        <nav className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5" aria-label="Catégories">
          {[{ _id: "all", name: { fr: L.all, ar: L.all } } as Pick<CategoryDTO, "_id" | "name">, ...categories].map((c) => (
            <button
              key={c._id}
              onClick={() => setCat(c._id)}
              aria-pressed={cat === c._id}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition ${cat === c._id ? "bg-white text-brand" : "bg-white/10 text-white"}`}
            >
              {t(c.name, lang)}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 py-4 pb-28">
        {special && cat === "all" && (
          <button onClick={() => setSelected(special)} className="flex items-center gap-4 rounded-3xl bg-accent p-3 text-start text-white shadow-lg">
            <ProductImage src={special.image} alt={t(special.name, lang)} className="h-20 w-20 shrink-0 rounded-2xl" />
            <span className="flex flex-col">
              <span className="text-xs uppercase tracking-[0.12em] text-white/80">{L.special}</span>
              <span className="text-lg font-semibold">{t(special.name, lang)}</span>
              <span className="text-sm text-white/85">{money(special.variants[0].price, cur)}</span>
            </span>
          </button>
        )}

        <motion.ul layout className="grid gap-3 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <motion.li key={p._id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}>
                <TiltCard className="h-full">
                  <button
                    onClick={() => setSelected(p)}
                    className={`flex h-full w-full items-center gap-3 rounded-2xl border border-line bg-card p-2.5 text-start transition hover:shadow-md ${p.available ? "" : "opacity-60"}`}
                  >
                    <ProductImage src={p.image} alt={t(p.name, lang)} className="h-20 w-20 shrink-0 rounded-xl" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="font-semibold">{t(p.name, lang)}</span>
                      <span className="truncate text-sm text-muted">{t(p.description, lang)}</span>
                      <span className="flex items-center gap-2">
                        <span className="font-bold text-accent">{money(Math.min(...p.variants.map((v) => v.price)), cur)}</span>
                        {!p.available && <span className="rounded-full bg-fg px-2 py-0.5 text-xs font-semibold text-bg">{L.soldOut}</span>}
                      </span>
                    </span>
                  </button>
                </TiltCard>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        <p className="pt-2 text-center text-xs text-muted">Akram &amp; Salma</p>
      </main>

      {/* Barre d'actions */}
      {(canOrder || table) && (
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-3xl gap-3 border-t border-line bg-bg/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
          {table && settings.features.tableService && (
            <button onClick={() => setSheet("waiter")} className="flex h-13 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-card px-4 py-3.5 font-semibold">
              <Bell size={18} aria-hidden /> {L.callWaiter}
            </button>
          )}
          {canOrder && (
            <button onClick={() => setSheet("cart")} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand px-4 py-3.5 font-semibold text-white">
              <ShoppingBag size={18} aria-hidden /> {L.cart}
              <span className="rounded-full bg-accent px-2 text-sm">{count}</span>
            </button>
          )}
        </div>
      )}

      {/* Fiche produit */}
      <Overlay open={!!selected} onClose={() => setSelected(null)} label={selected ? t(selected.name, lang) : ""}>
        {selected && (
          <ProductSheet
            product={selected}
            lang={lang}
            currency={cur}
            canOrder={canOrder}
            onAdd={(v) => {
              add(selected, v);
              setSelected(null);
            }}
          />
        )}
      </Overlay>

      {/* Panier / commande */}
      <Overlay open={sheet === "cart" || sheet === "checkout" || sheet === "done"} onClose={() => setSheet(null)} label={L.cart}>
        <Checkout
          settings={settings}
          lang={lang}
          table={table}
          cart={cart}
          step={sheet as "cart" | "checkout" | "done"}
          setStep={setSheet}
          changeQty={changeQty}
          clear={() => setCart([])}
        />
      </Overlay>

      {/* Appel serveur */}
      <Overlay open={sheet === "waiter" || sheet === "waiterSent"} onClose={() => setSheet(null)} label={L.callWaiter}>
        {sheet === "waiter" ? (
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-2xl font-bold">{L.why}</h2>
            {([["order", L.reasonOrder], ["bill", L.reasonBill], ["other", L.reasonOther]] as const).map(([r, label]) => (
              <button key={r} onClick={() => callWaiter(r)} className="h-13 rounded-xl border border-line bg-card px-4 py-3.5 font-semibold hover:border-accent">
                {label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-green-700 text-3xl text-white">✓</motion.span>
            <h2 className="font-display text-2xl font-bold">{L.waiterComing}</h2>
            <p className="text-muted">{L.table} {table} · {reason === "order" ? L.reasonOrder : reason === "bill" ? L.reasonBill : L.reasonOther}</p>
            <p className="text-sm text-muted">{L.waiterHint}</p>
            <button onClick={() => setSheet(null)} className="mt-2 w-full rounded-xl bg-brand py-3.5 font-semibold text-white">{L.ok}</button>
          </div>
        )}
      </Overlay>
    </div>
  );
}

function Overlay({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-bg p-5 sm:rounded-3xl"
            initial={{ y: 60, opacity: 0, rotateX: 8 }}
            animate={{ y: 0, opacity: 1, rotateX: 0 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            style={{ transformPerspective: 1000 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={onClose} aria-label="Fermer" className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-card">
              <X size={18} aria-hidden />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ProductSheet({ product, lang, currency, canOrder, onAdd }: { product: ProductDTO; lang: Lang; currency: string; canOrder: boolean; onAdd: (v: ProductDTO["variants"][number]) => void }) {
  const [v, setV] = useState(0);
  const L = dict(lang);
  const other: Lang = lang === "fr" ? "ar" : "fr";
  return (
    <div className="flex flex-col gap-4">
      <ProductImage src={product.image} alt={t(product.name, lang)} className="-mx-5 -mt-5 h-60 w-[calc(100%+2.5rem)] max-w-none" />
      <div>
        <h2 className="font-display text-3xl font-bold">{t(product.name, lang)}</h2>
        {product.name[other] && <p className="text-muted">{product.name[other]}</p>}
      </div>
      {t(product.description, lang) && <p className="leading-relaxed">{t(product.description, lang)}</p>}
      {product.variants.length > 1 && (
        <div role="radiogroup" aria-label={L.format} className="flex flex-wrap gap-2">
          {product.variants.map((x, i) => (
            <button key={x.label} role="radio" aria-checked={v === i} onClick={() => setV(i)} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${v === i ? "border-accent bg-accent text-white" : "border-line bg-card"}`}>
              {x.label} · {money(x.price, currency)}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <span className="text-2xl font-bold text-accent">{money(product.variants[v].price, currency)}</span>
        {!product.available ? (
          <span className="rounded-full bg-fg px-3 py-1.5 text-sm font-semibold text-bg">{L.soldOut}</span>
        ) : (
          canOrder && (
            <button onClick={() => onAdd(product.variants[v])} className="rounded-xl bg-brand px-6 py-3.5 font-semibold text-white">
              {L.addToCart}
            </button>
          )
        )}
      </div>
    </div>
  );
}

function Checkout({
  settings,
  lang,
  table,
  cart,
  step,
  setStep,
  changeQty,
  clear,
}: {
  settings: SettingsDTO;
  lang: Lang;
  table: number | null;
  cart: CartLine[];
  step: "cart" | "checkout" | "done";
  setStep: (s: Sheet) => void;
  changeQty: (i: number, d: number) => void;
  clear: () => void;
}) {
  const L = dict(lang);
  const cur = settings.currency;
  const [mode, setMode] = useState<Mode>(table ? "table" : settings.features.delivery ? "delivery" : "pickup");
  const [form, setForm] = useState({ name: "", phone: "", address: "", date: "", slot: "", note: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ code: string; whatsappUrl: string } | null>(null);

  const subtotal = cart.reduce((s, l) => s + l.price * l.quantity, 0);
  const free = settings.freeDeliveryFrom > 0 && subtotal >= settings.freeDeliveryFrom;
  const fee = mode === "delivery" && !free ? settings.deliveryFee : 0;
  // Calculé une seule fois à l'ouverture du formulaire (date minimale selon le délai de préparation).
  const [minDate] = useState(() => new Date(Date.now() + settings.minOrderNoticeHours * 3600_000).toISOString().slice(0, 10));

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((l) => ({ product: l.product, variant: l.variant, quantity: l.quantity })),
          customer: { name: form.name, phone: form.phone, address: form.address },
          mode,
          table: table ?? undefined,
          date: form.date,
          slot: form.slot,
          note: form.note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.details?.[0]?.message ?? data.error ?? L.error);
        return;
      }
      setResult(data);
      clear();
      setStep("done");
    } catch {
      setError(L.error);
    } finally {
      setBusy(false);
    }
  };

  if (step === "done" && result)
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-700 text-3xl text-white">✓</span>
        <h2 className="font-display text-2xl font-bold">{L.orderReady}</h2>
        <p className="text-sm text-muted">N° {result.code}</p>
        <p className="text-muted">{L.orderHint}</p>
        <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="w-full rounded-xl bg-green-700 py-3.5 font-semibold text-white">
          {L.orderSend}
        </a>
      </div>
    );

  if (!cart.length) return <p className="py-10 text-center text-muted">{L.emptyCart}</p>;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-bold">{step === "cart" ? L.cart : L.sendOrder}</h2>

      {step === "cart" ? (
        <ul className="flex flex-col gap-2">
          {cart.map((l, i) => (
            <li key={`${l.product}-${l.variant}`} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-3">
              <span className="flex flex-col">
                <span className="font-semibold">{t(l.name, lang)}</span>
                <span className="text-sm text-muted">{l.variant} · {money(l.price, cur)}</span>
              </span>
              <span className="flex items-center gap-2">
                <button onClick={() => changeQty(i, -1)} aria-label="−1" className="flex h-9 w-9 items-center justify-center rounded-lg border border-line"><Minus size={16} aria-hidden /></button>
                <span aria-live="polite" className="w-5 text-center font-semibold">{l.quantity}</span>
                <button onClick={() => changeQty(i, 1)} aria-label="+1" className="flex h-9 w-9 items-center justify-center rounded-lg border border-line"><Plus size={16} aria-hidden /></button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          {error && <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm font-semibold text-red-800">{error}</p>}
          {!table && (
            <div className="grid grid-cols-2 gap-2">
              {(["delivery", "pickup"] as const).filter((m) => m === "pickup" || settings.features.delivery).map((m) => (
                <button type="button" key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`rounded-xl border-2 py-3 font-semibold ${mode === m ? "border-accent text-accent" : "border-line"}`}>
                  {m === "delivery" ? L.delivery : L.pickup}
                </button>
              ))}
            </div>
          )}
          <Field label={L.name} value={form.name} onChange={(v) => setForm({ ...form, name: v })} autoComplete="name" required />
          <Field label={L.phone} value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} type="tel" autoComplete="tel" required />
          {mode === "delivery" && <Field label={L.address} value={form.address} onChange={(v) => setForm({ ...form, address: v })} autoComplete="street-address" required />}
          {!table && (
            <div className="grid grid-cols-2 gap-2">
              <Field label={L.date} value={form.date} onChange={(v) => setForm({ ...form, date: v })} type="date" min={minDate} />
              <Field label={L.slot} value={form.slot} onChange={(v) => setForm({ ...form, slot: v })} placeholder="14h – 18h" />
            </div>
          )}
          <Field label={L.note} value={form.note} onChange={(v) => setForm({ ...form, note: v })} />
          <button id="submit-order" type="submit" hidden />
        </form>
      )}

      <div className="border-t border-line pt-3 text-sm">
        <Row label={L.subtotal} value={money(subtotal, cur)} />
        {mode !== "table" && <Row label={mode === "delivery" ? L.delivery : L.pickup} value={fee ? money(fee, cur) : L.free} />}
        <Row label={L.total} value={money(subtotal + fee, cur)} strong />
      </div>

      {step === "cart" ? (
        <button onClick={() => setStep("checkout")} className="rounded-xl bg-brand py-3.5 font-semibold text-white">{L.continue}</button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setStep("cart")} className="rounded-xl border border-line py-3.5 font-semibold">{L.back}</button>
          <button disabled={busy} onClick={() => document.getElementById("submit-order")?.click()} className="rounded-xl bg-accent py-3.5 font-semibold text-white disabled:opacity-60">
            {busy ? "…" : L.sendOrder}
          </button>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, ...rest }: { label: string; value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      <input {...rest} value={value} onChange={(e) => onChange(e.target.value)} className="h-12 rounded-xl border border-line bg-card px-3 text-base font-normal" />
    </label>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between py-0.5 ${strong ? "text-lg font-bold" : "text-muted"}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
