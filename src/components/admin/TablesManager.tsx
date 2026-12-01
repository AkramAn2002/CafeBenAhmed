"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { TableDTO } from "@/lib/types";
import { Check } from "./ProductsManager";
import { btnDanger, btnGhost, btnPrimary, Card, inputCls, PageTitle } from "./ui";

export function TablesManager({ initial, baseUrl }: { initial: TableDTO[]; baseUrl: string }) {
  const [tables, setTables] = useState(initial);
  const [number, setNumber] = useState(String((initial.at(-1)?.number ?? 0) + 1));
  const [error, setError] = useState("");
  const urlFor = (n: number) => `${baseUrl}/menu?table=${n}`;

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const t = await api<TableDTO>("/api/tables", "POST", { number: Number(number) });
      setTables([...tables, t].sort((a, b) => a.number - b.number));
      setNumber(String(Number(number) + 1));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <>
      <PageTitle
        title="Tables QR / NFC"
        subtitle="Chaque table a son lien : imprimez le QR code ou écrivez le lien sur un tag NFC (app NFC Tools → Écrire → URL)."
        action={<button onClick={() => window.print()} className={btnGhost}>Imprimer les QR</button>}
      />
      <Card className="mb-5 print:hidden">
        <form onSubmit={add} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-semibold">Numéro de table<input type="number" min={1} required className={`${inputCls} w-32`} value={number} onChange={(e) => setNumber(e.target.value)} /></label>
          <button className={btnPrimary}>Ajouter la table</button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
      </Card>
      <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(220px,1fr))]">
        {tables.map((t) => (
          <TableCard
            key={t._id}
            table={t}
            url={urlFor(t.number)}
            onToggle={async (active) => {
              setTables((ts) => ts.map((x) => (x._id === t._id ? { ...x, active } : x)));
              await api(`/api/tables/${t._id}`, "PATCH", { active }).catch((e) => alert(e.message));
            }}
            onDelete={async () => {
              if (!confirm(`Supprimer la table ${t.number} ?`)) return;
              await api(`/api/tables/${t._id}`, "DELETE");
              setTables((ts) => ts.filter((x) => x._id !== t._id));
            }}
          />
        ))}
      </ul>
    </>
  );
}

function TableCard({ table, url, onToggle, onDelete }: { table: TableDTO; url: string; onToggle: (v: boolean) => void; onDelete: () => void }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M" }).then(setSvg);
  }, [url]);
  return (
    <li className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-card p-4 text-center break-inside-avoid">
      <div className="font-display text-2xl font-bold">Table {table.number}</div>
      <div role="img" aria-label={`QR code de la table ${table.number}`} className="w-40 rounded-lg bg-white p-2" dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="flex w-full items-center gap-1">
        <input readOnly aria-label="Lien NFC" value={url} className={`${inputCls} h-9 text-xs`} onFocus={(e) => e.target.select()} />
        <button onClick={() => navigator.clipboard.writeText(url)} className={`${btnGhost} h-9 px-3 text-xs print:hidden`}>Copier</button>
      </div>
      <div className="flex w-full items-center justify-between print:hidden">
        <Check label="Active" checked={table.active} onChange={onToggle} />
        <button onClick={onDelete} className={`${btnDanger} h-9 px-3 text-sm`}>Supprimer</button>
      </div>
    </li>
  );
}
