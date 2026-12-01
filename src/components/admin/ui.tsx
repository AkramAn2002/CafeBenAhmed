import type { ReactNode } from "react";

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-card p-5 ${className}`}>{children}</div>;
}

export const inputCls = "h-11 w-full rounded-xl border border-line bg-bg px-3 text-base";
export const btnPrimary = "inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 font-semibold text-white hover:opacity-90 disabled:opacity-50";
export const btnGhost = "inline-flex h-11 items-center justify-center rounded-xl border border-line px-4 font-semibold hover:bg-card";
export const btnDanger = "inline-flex h-11 items-center justify-center rounded-xl border border-red-700 px-4 font-semibold text-red-700 hover:bg-red-50";

export function AdminSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-3">
      <div className="h-10 w-1/3 rounded bg-line" />
      <div className="h-24 rounded-2xl bg-line" />
      <div className="h-24 rounded-2xl bg-line" />
    </div>
  );
}
