"use client";

import { useState } from "react";
import { api } from "@/lib/client-api";
import type { CategoryDTO } from "@/lib/types";
import { Check } from "./ProductsManager";
import { btnDanger, btnPrimary, Card, inputCls, PageTitle } from "./ui";

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function CategoriesManager({ initial }: { initial: CategoryDTO[] }) {
  const [cats, setCats] = useState(initial);
  const [fr, setFr] = useState("");
  const [ar, setAr] = useState("");
  const [error, setError] = useState("");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const c = await api<CategoryDTO>("/api/categories", "POST", { name: { fr, ar }, slug: slugify(fr), order: cats.length });
      setCats([...cats, c]);
      setFr("");
      setAr("");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const patch = async (c: CategoryDTO, body: Partial<CategoryDTO>) => {
    setCats((cs) => cs.map((x) => (x._id === c._id ? { ...x, ...body } : x)));
    try {
      await api(`/api/categories/${c._id}`, "PATCH", body);
    } catch (err) {
      setCats((cs) => cs.map((x) => (x._id === c._id ? c : x)));
      alert((err as Error).message);
    }
  };

  const remove = async (c: CategoryDTO) => {
    if (!confirm(`Supprimer la catégorie « ${c.name.fr} » ?`)) return;
    try {
      await api(`/api/categories/${c._id}`, "DELETE");
      setCats((cs) => cs.filter((x) => x._id !== c._id));
    } catch (err) {
      alert((err as Error).message);
    }
  };

  return (
    <>
      <PageTitle title="Catégories" subtitle="Les onglets du menu, dans l'ordre d'affichage." />
      <Card className="mb-5">
        <form onSubmit={add} className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm font-semibold">Nom (français)<input required className={inputCls} value={fr} onChange={(e) => setFr(e.target.value)} /></label>
          <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm font-semibold">Nom (arabe)<input dir="rtl" className={inputCls} value={ar} onChange={(e) => setAr(e.target.value)} /></label>
          <button className={btnPrimary}>Ajouter</button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
      </Card>
      <ul className="flex flex-col gap-2">
        {cats.map((c) => (
          <li key={c._id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card p-3">
            <input aria-label="Ordre" type="number" className={`${inputCls} w-20`} defaultValue={c.order} onBlur={(e) => Number(e.target.value) !== c.order && patch(c, { order: Number(e.target.value) })} />
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{c.name.fr}</div>
              {c.name.ar && <div dir="rtl" className="text-sm text-muted">{c.name.ar}</div>}
            </div>
            <Check label="Visible" checked={c.active} onChange={(v) => patch(c, { active: v })} />
            <button onClick={() => remove(c)} className={btnDanger}>Supprimer</button>
          </li>
        ))}
      </ul>
    </>
  );
}
