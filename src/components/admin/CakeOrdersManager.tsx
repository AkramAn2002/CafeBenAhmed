"use client";

import { Fragment, useEffect, useState } from "react";
import { CAKE_STATUSES, cakeSummary, type CakeConfig, type CakeStatus } from "@/lib/cake";
import { cakeSVG } from "@/lib/cake-svg";
import { api } from "@/lib/client-api";
import { money, whatsappLink } from "@/lib/format";
import { btnGhost, inputCls, PageTitle } from "./ui";

export type CakeOrderDTO = {
  _id: string;
  code: string;
  config: CakeConfig;
  preview?: string;
  customer: { name: string; phone: string; address: string };
  mode: "pickup" | "delivery";
  date: string;
  slot: string;
  note: string;
  price: number;
  deliveryFee: number;
  total: number;
  status: CakeStatus;
  createdAt: string;
};

const FLOW: CakeStatus[] = ["new", "accepted", "preparing", "ready", "done"];
const BADGE: Record<CakeStatus, string> = {
  new: "bg-red-100 text-red-800",
  accepted: "bg-amber-100 text-amber-800",
  preparing: "bg-blue-100 text-blue-800",
  ready: "bg-accent/15 text-accent",
  done: "bg-line text-muted",
  cancelled: "bg-line text-muted line-through",
};

function fmtDate(d: string) {
  const date = new Date(`${d}T12:00:00`);
  return Number.isNaN(date.getTime()) ? d : date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

function Visual({ o, className }: { o: CakeOrderDTO; className: string }) {
  return o.preview ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/api/cake/preview/${o.preview}`} alt={`Photo du gâteau ${o.code}`} className={`${className} object-cover`} />
  ) : (
    <div className={`${className} flex items-center justify-center bg-[#EFE4D3]`} dangerouslySetInnerHTML={{ __html: cakeSVG(o.config, { plate: false }) }} />
  );
}

export function CakeOrdersManager({ initial, currency }: { initial: CakeOrderDTO[]; currency: string }) {
  const [orders, setOrders] = useState(initial);
  const [selected, setSelected] = useState<string | null>(initial[0]?._id ?? null);
  const [filter, setFilter] = useState<"open" | "all">("open");

  useEffect(() => {
    const id = setInterval(() => api<CakeOrderDTO[]>("/api/cake/orders").then(setOrders).catch(() => {}), 20000);
    return () => clearInterval(id);
  }, []);

  const setStatus = async (o: CakeOrderDTO, status: CakeStatus) => {
    setOrders((os) => os.map((x) => (x._id === o._id ? { ...x, status } : x)));
    await api(`/api/cake/orders/${o._id}`, "PATCH", { status }).catch((e: Error) => alert(e.message));
  };

  const list = orders.filter((o) => filter === "all" || !["done", "cancelled"].includes(o.status));
  const o = list.find((x) => x._id === selected) ?? list[0];

  return (
    <>
      <PageTitle
        title="Gâteaux sur mesure"
        subtitle="Les gâteaux composés par les clients, avec leur photo et la fiche de fabrication."
        action={
          <select aria-label="Filtrer" className={`${inputCls} w-48`} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="open">En cours</option>
            <option value="all">Toutes</option>
          </select>
        }
      />
      {!list.length ? (
        <p className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">Aucune commande de gâteau pour l&apos;instant. Les clients composent leur gâteau sur la page <a className="font-semibold text-accent underline" href="/gateau" target="_blank">/gateau</a>.</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          <ul className="flex flex-col gap-2">
            {list.map((x) => (
              <li key={x._id}>
                <button type="button" onClick={() => setSelected(x._id)} className={`flex w-full items-center gap-3 rounded-2xl border-[1.5px] bg-card p-2.5 text-left ${x._id === o?._id ? "border-accent ring-2 ring-accent/15" : "border-line"}`}>
                  <Visual o={x} className="h-14 w-14 shrink-0 overflow-hidden rounded-xl" />
                  <span className="min-w-0">
                    <strong className="block truncate text-sm">{x.code} · {x.customer.name}</strong>
                    <small className="text-xs text-muted">{fmtDate(x.date)} · {x.slot}</small>
                    <span className={`mt-1 block w-fit rounded-full px-2 py-0.5 text-[11px] font-bold ${BADGE[x.status]}`}>{CAKE_STATUSES[x.status]}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {o && (
            <div className="grid items-start gap-5 xl:grid-cols-[.95fr_1.05fr]">
              <div>
                <Visual o={o} className="aspect-square w-full overflow-hidden rounded-3xl" />
                <p className="mt-2 text-xs text-muted">{o.preview ? "Photo validée par le client · référence visuelle pour l'atelier." : "Pas de photo IA : illustration générée à partir des choix."}</p>
              </div>
              <div className="rounded-3xl border border-line bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <small className="text-xs font-bold tracking-[0.12em] text-muted">FICHE DE FABRICATION</small>
                    <h2 className="font-display text-2xl font-semibold">{o.code}</h2>
                  </div>
                  <strong className="font-display text-2xl">{money(o.total, currency)}</strong>
                </div>
                <div role="group" aria-label="Statut" className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                  {FLOW.map((s, i) => {
                    const idx = FLOW.indexOf(o.status);
                    return (
                      <button key={s} type="button" onClick={() => setStatus(o, s)}
                        className={`min-h-11 rounded-xl border-[1.5px] px-2 text-xs font-bold ${s === o.status ? "border-fg bg-fg text-white" : i < idx ? "border-accent bg-accent/10 text-accent" : "border-line bg-card"}`}>
                        {CAKE_STATUSES[s]}
                      </button>
                    );
                  })}
                </div>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  {cakeSummary(o.config).map(([k, v]) => (<Fragment key={k}><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></Fragment>))}
                </dl>
                <hr className="my-4 border-line" />
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  <dt className="text-muted">Client</dt><dd className="font-semibold">{o.customer.name}</dd>
                  <dt className="text-muted">Téléphone</dt><dd className="font-semibold">{o.customer.phone}</dd>
                  <dt className="text-muted">{o.mode === "delivery" ? "Livraison" : "Retrait"}</dt>
                  <dd className="font-semibold">{fmtDate(o.date)} à {o.slot}{o.mode === "delivery" ? ` · ${o.customer.address}` : " · boutique"}</dd>
                  {o.note && (<><dt className="text-muted">Remarque</dt><dd className="font-semibold">{o.note}</dd></>)}
                </dl>
                <div className="mt-5 flex flex-wrap gap-2">
                  <a className="inline-flex h-11 items-center rounded-xl bg-accent px-4 font-semibold text-white" target="_blank" rel="noopener noreferrer"
                    href={whatsappLink(o.customer.phone.replace(/\s/g, "").replace(/^0/, "212").replace(/^\+/, ""), `Bonjour ${o.customer.name}, Délices Makroum a bien reçu votre commande de gâteau ${o.code}.`)}>
                    WhatsApp
                  </a>
                  <a className={btnGhost} href={`tel:${o.customer.phone.replace(/\s/g, "")}`}>Appeler</a>
                  <button type="button" className={btnGhost} onClick={() => window.print()}>Imprimer</button>
                  {o.status !== "cancelled" && <button type="button" className={`${btnGhost} text-red-700`} onClick={() => confirm(`Annuler la commande ${o.code} ?`) && setStatus(o, "cancelled")}>Annuler</button>}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
