"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import { money } from "@/lib/format";
import type { OrderDTO, OrderStatus } from "@/lib/types";
import { inputCls, PageTitle } from "./ui";

const STATUS: Record<OrderStatus, string> = { new: "Nouvelle", confirmed: "Confirmée", ready: "Prête", delivered: "Livrée / servie", cancelled: "Annulée" };
const MODE = { delivery: "Livraison", pickup: "Retrait", table: "Table" } as const;

export function OrdersManager({ initial, currency }: { initial: OrderDTO[]; currency: string }) {
  const [orders, setOrders] = useState(initial);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");

  useEffect(() => {
    const id = setInterval(() => api<OrderDTO[]>("/api/orders").then(setOrders).catch(() => {}), 15000);
    return () => clearInterval(id);
  }, []);

  const setStatus = async (o: OrderDTO, status: OrderStatus) => {
    setOrders((os) => os.map((x) => (x._id === o._id ? { ...x, status } : x)));
    await api(`/api/orders/${o._id}`, "PATCH", { status }).catch((e) => alert(e.message));
  };

  const list = orders.filter((o) => filter === "all" || o.status === filter);

  return (
    <>
      <PageTitle
        title="Commandes"
        subtitle="Les commandes du site, aussi envoyées sur WhatsApp."
        action={
          <select aria-label="Filtrer par statut" className={`${inputCls} w-52`} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="all">Toutes</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        }
      />
      <ul className="flex flex-col gap-3">
        {list.map((o) => (
          <li key={o._id} className={`rounded-2xl border bg-card p-4 ${o.status === "new" ? "border-accent border-2" : "border-line"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-semibold">
                  {o.code} · {o.customer.name} <span className="font-normal text-muted">· {o.customer.phone}</span>
                </div>
                <div className="text-sm text-muted">
                  {MODE[o.mode]}{o.table ? ` ${o.table}` : ""}{o.date ? ` · ${o.date}` : ""}{o.slot ? ` ${o.slot}` : ""} · {new Date(o.createdAt).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
                </div>
                {o.customer.address && <div className="text-sm">{o.customer.address}</div>}
              </div>
              <select aria-label="Statut" className={`${inputCls} w-48`} value={o.status} onChange={(e) => setStatus(o, e.target.value as OrderStatus)}>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <ul className="mt-3 border-t border-line pt-2 text-sm">
              {o.items.map((i, k) => (
                <li key={k} className="flex justify-between">
                  <span>{i.quantity} × {i.name} ({i.variant})</span>
                  <span>{money(i.price * i.quantity, currency)}</span>
                </li>
              ))}
              {o.note && <li className="mt-1 italic text-muted">« {o.note} »</li>}
              <li className="mt-1 flex justify-between font-bold"><span>Total</span><span>{money(o.total, currency)}</span></li>
            </ul>
          </li>
        ))}
        {!list.length && <li className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">Aucune commande.</li>}
      </ul>
    </>
  );
}
