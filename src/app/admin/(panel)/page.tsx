import { Suspense } from "react";
import { LiveCalls } from "@/components/admin/LiveCalls";
import { AdminSkeleton, Card, PageTitle } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getDashboardStats, getPendingWaiterCalls, getSettings } from "@/lib/data";

export default function DashboardPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await requireAdminPage();
  const [stats, calls, settings] = await Promise.all([getDashboardStats(), getPendingWaiterCalls(), getSettings()]);
  const tiles = [
    ["Produits", stats.products],
    ["Indisponibles", stats.unavailable],
    ["Commandes (24 h)", stats.ordersToday],
    ["Nouvelles commandes", stats.newOrders],
  ] as const;
  return (
    <>
      <PageTitle title={`Bonjour 👋`} subtitle={`${settings.name} — vue d'ensemble`} />
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(170px,1fr))]">
        {tiles.map(([label, value]) => (
          <Card key={label}>
            <div className="text-sm text-muted">{label}</div>
            <div className="mt-1 font-display text-4xl font-bold">{value}</div>
          </Card>
        ))}
      </div>
      {settings.features.tableService && (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-2xl font-bold">Appels des tables</h2>
          <LiveCalls initial={calls} />
        </section>
      )}
    </>
  );
}
