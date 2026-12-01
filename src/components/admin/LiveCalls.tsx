"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { WaiterCallDTO } from "@/lib/types";

const REASONS = { order: "Veut commander", bill: "Demande l'addition", other: "Autre demande" } as const;

/** Liste des appels serveur, rafraîchie toutes les 5 s (à remplacer par du temps réel plus tard si besoin). */
export function LiveCalls({ initial }: { initial: WaiterCallDTO[] }) {
  const [calls, setCalls] = useState(initial);

  useEffect(() => {
    const id = setInterval(async () => {
      try {
        setCalls(await api<WaiterCallDTO[]>("/api/waiter-calls"));
      } catch {
        /* réseau : on réessaie au prochain tour */
      }
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const done = async (id: string) => {
    setCalls((c) => c.filter((x) => x._id !== id));
    await api(`/api/waiter-calls/${id}`, "PATCH", { status: "done" }).catch(() => {});
  };

  if (!calls.length) return <p className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">Aucun appel en attente.</p>;

  return (
    <ul className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]" aria-live="polite">
      {calls.map((c) => (
        <li key={c._id} className="flex items-center justify-between gap-3 rounded-2xl border-2 border-accent bg-card p-4">
          <div>
            <div className="font-display text-2xl font-bold">Table {c.table}</div>
            <div className="text-sm text-muted">
              {REASONS[c.reason]} · {new Date(c.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
          <button onClick={() => done(c._id)} className="h-11 rounded-xl bg-brand px-4 font-semibold text-white">Traité</button>
        </li>
      ))}
    </ul>
  );
}
