"use client";

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};

/** « Ouvert maintenant » calculé à l'heure du Maroc. */
export function OpenStatus({ open, close, timeZone, className = "" }: { open: number; close: number; timeZone: string; className?: string }) {
  const hour = useSyncExternalStore(
    subscribe,
    () => Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone }).formatToParts(new Date()).find((p) => p.type === "hour")?.value ?? 0) % 24,
    () => null,
  );
  if (hour === null) return <span className={className}>&nbsp;</span>;
  const isOpen = close > open ? hour >= open && hour < close : hour >= open || hour < close;
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className={`relative flex h-2.5 w-2.5`}>
        {isOpen && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${isOpen ? "bg-emerald-500" : "bg-red-500"}`} />
      </span>
      {isOpen ? `Ouvert maintenant · jusqu’à ${close === 24 ? "minuit" : `${close}h`}` : `Fermé · ouvre à ${open}h`}
    </span>
  );
}
