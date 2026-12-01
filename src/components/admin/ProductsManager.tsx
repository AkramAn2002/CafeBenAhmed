"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductImage } from "@/components/ui/ProductImage";
import { api } from "@/lib/client-api";
import { money } from "@/lib/format";
import type { CategoryDTO, ProductDTO } from "@/lib/types";
import { btnDanger, btnGhost, btnPrimary, Card, inputCls, PageTitle } from "./ui";

type Draft = Omit<ProductDTO, "_id"> & { _id?: string };

const empty = (category: string): Draft => ({
  name: { fr: "", ar: "" },
  description: { fr: "", ar: "" },
  category,
  image: "",
  variants: [{ label: "Standard", price: 0 }],
  available: true,
  featured: false,
  isSpecial: false,
  order: 0,
});

export function ProductsManager({ initial, categories, currency }: { initial: ProductDTO[]; categories: CategoryDTO[]; currency: string }) {
  const [products, setProducts] = useState(initial);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const catName = (id: string) => categories.find((c) => c._id === id)?.name.fr ?? "—";

  const list = useMemo(
    () => products.filter((p) => (filter === "all" || p.category === filter) && p.name.fr.toLowerCase().includes(query.toLowerCase())),
    [products, filter, query],
  );

  const toggle = async (p: ProductDTO) => {
    setProducts((ps) => ps.map((x) => (x._id === p._id ? { ...x, available: !x.available } : x)));
    try {
      await api(`/api/products/${p._id}`, "PATCH", { available: !p.available });
    } catch (e) {
      setProducts((ps) => ps.map((x) => (x._id === p._id ? p : x)));
      alert((e as Error).message);
    }
  };

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    setError("");
    try {
      const { _id, ...body } = draft;
      if (_id) {
        const updated = await api<ProductDTO>(`/api/products/${_id}`, "PATCH", body);
        setProducts((ps) => ps.map((x) => (x._id === _id ? updated : x)));
      } else {
        const created = await api<ProductDTO>("/api/products", "POST", body);
        setProducts((ps) => [...ps, created]);
      }
      setDraft(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!draft?._id || !confirm(`Supprimer « ${draft.name.fr} » ? Cette action est définitive.`)) return;
    await api(`/api/products/${draft._id}`, "DELETE");
    setProducts((ps) => ps.filter((x) => x._id !== draft._id));
    setDraft(null);
  };

  if (draft) {
    const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
    return (
      <>
        <PageTitle title={draft._id ? "Modifier le produit" : "Nouveau produit"} />
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <Card className="flex flex-col gap-4">
            {error && <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm font-semibold text-red-800">{error}</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              <Label text="Nom (français)"><input className={inputCls} value={draft.name.fr} onChange={(e) => set({ name: { ...draft.name, fr: e.target.value } })} /></Label>
              <Label text="Nom (arabe)"><input dir="rtl" className={inputCls} value={draft.name.ar ?? ""} onChange={(e) => set({ name: { ...draft.name, ar: e.target.value } })} /></Label>
            </div>
            <Label text="Description (français)">
              <textarea rows={3} className={`${inputCls} h-auto py-2`} value={draft.description.fr} onChange={(e) => set({ description: { ...draft.description, fr: e.target.value } })} />
            </Label>
            <Label text="Description (arabe)">
              <textarea dir="rtl" rows={2} className={`${inputCls} h-auto py-2`} value={draft.description.ar ?? ""} onChange={(e) => set({ description: { ...draft.description, ar: e.target.value } })} />
            </Label>
            <div className="grid gap-3 sm:grid-cols-2">
              <Label text="Catégorie">
                <select className={inputCls} value={draft.category} onChange={(e) => set({ category: e.target.value })}>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name.fr}</option>)}
                </select>
              </Label>
              <Label text="Ordre d'affichage"><input type="number" className={inputCls} value={draft.order} onChange={(e) => set({ order: Number(e.target.value) })} /></Label>
            </div>
            <Label text="URL de la photo (Cloudinary, etc.)">
              <input type="url" className={inputCls} value={draft.image} placeholder="https://…" onChange={(e) => set({ image: e.target.value })} />
            </Label>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-semibold">Formats et prix ({currency})</legend>
              {draft.variants.map((v, i) => (
                <div key={i} className="flex gap-2">
                  <input aria-label="Format" className={inputCls} value={v.label} onChange={(e) => set({ variants: draft.variants.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })} />
                  <input aria-label="Prix" type="number" min={0} className={`${inputCls} max-w-32`} value={v.price} onChange={(e) => set({ variants: draft.variants.map((x, k) => (k === i ? { ...x, price: Number(e.target.value) } : x)) })} />
                  <button type="button" aria-label="Retirer ce format" disabled={draft.variants.length === 1} className={`${btnGhost} px-3`} onClick={() => set({ variants: draft.variants.filter((_, k) => k !== i) })}>
                    <Trash2 size={16} aria-hidden />
                  </button>
                </div>
              ))}
              <button type="button" className={`${btnGhost} self-start`} onClick={() => set({ variants: [...draft.variants, { label: "", price: 0 }] })}>
                <Plus size={16} aria-hidden className="me-1" /> Ajouter un format
              </button>
            </fieldset>

            <div className="flex flex-wrap gap-5">
              <Check label="Disponible" checked={draft.available} onChange={(v) => set({ available: v })} />
              <Check label="Mis en avant (page d'accueil)" checked={draft.featured} onChange={(v) => set({ featured: v })} />
              <Check label="Spécialité du jour" checked={draft.isSpecial} onChange={(v) => set({ isSpecial: v })} />
            </div>

            <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-4">
              <div className="flex gap-2">
                <button onClick={save} disabled={busy} className={btnPrimary}>{busy ? "Enregistrement…" : "Enregistrer"}</button>
                <button onClick={() => setDraft(null)} className={btnGhost}>Annuler</button>
              </div>
              {draft._id && <button onClick={remove} className={btnDanger}>Supprimer</button>}
            </div>
          </Card>

          <Card className="h-fit">
            <div className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-muted">Aperçu client</div>
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-bg p-2.5">
              <ProductImage src={draft.image} alt="" className="h-20 w-20 shrink-0 rounded-xl" />
              <div className="min-w-0">
                <div className="font-semibold">{draft.name.fr || "Nom du produit"}</div>
                <div className="truncate text-sm text-muted">{draft.description.fr || "Description"}</div>
                <div className="font-bold text-accent">{money(Math.min(...draft.variants.map((v) => v.price || 0)), currency)}</div>
              </div>
            </div>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <PageTitle
        title="Produits"
        subtitle={`${products.length} produits`}
        action={
          <button disabled={!categories.length} onClick={() => setDraft(empty(categories[0]?._id ?? ""))} className={btnPrimary}>
            <Plus size={18} aria-hidden className="me-1" /> Ajouter un produit
          </button>
        }
      />
      {!categories.length && <p className="mb-4 rounded-xl bg-card p-4">Créez d&apos;abord une catégorie dans l&apos;onglet Catégories.</p>}
      <div className="mb-4 flex flex-wrap gap-2">
        <input type="search" placeholder="Rechercher…" aria-label="Rechercher un produit" className={`${inputCls} max-w-xs`} value={query} onChange={(e) => setQuery(e.target.value)} />
        <select aria-label="Filtrer par catégorie" className={`${inputCls} max-w-56`} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Toutes les catégories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name.fr}</option>)}
        </select>
      </div>
      <ul className="flex flex-col gap-2">
        {list.map((p) => (
          <li key={p._id} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
            <ProductImage src={p.image} alt="" className="h-14 w-14 shrink-0 rounded-xl" />
            <button onClick={() => setDraft(p)} className="min-w-0 flex-1 text-start">
              <div className="font-semibold">{p.name.fr}{p.isSpecial && <span className="ms-2 rounded-full bg-accent px-2 py-0.5 text-xs text-white">Spécialité</span>}</div>
              <div className="text-sm text-muted">{catName(p.category)} · {money(Math.min(...p.variants.map((v) => v.price)), currency)}</div>
            </button>
            <Check label={p.available ? "Disponible" : "Épuisé"} checked={p.available} onChange={() => toggle(p)} />
          </li>
        ))}
        {!list.length && <li className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">Aucun produit.</li>}
      </ul>
    </>
  );
}

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {text}
      <span className="font-normal">{children}</span>
    </label>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
      <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}
