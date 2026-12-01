import { Suspense } from "react";
import { OrdersManager } from "@/components/admin/OrdersManager";
import { AdminSkeleton } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getOrders, getSettings } from "@/lib/data";

export default function OrdersPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage();
  const [orders, settings] = await Promise.all([getOrders(), getSettings()]);
  return <OrdersManager initial={orders} currency={settings.currency} />;
}
