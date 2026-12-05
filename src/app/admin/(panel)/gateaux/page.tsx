import { Suspense } from "react";
import { CakeOrdersManager, type CakeOrderDTO } from "@/components/admin/CakeOrdersManager";
import { AdminSkeleton } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { CakeOrder } from "@/models/Cake";

export default function CakeOrdersPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage();
  await connectDB();
  const [orders, settings] = await Promise.all([CakeOrder.find().sort({ createdAt: -1 }).limit(200).lean(), getSettings()]);
  const initial = JSON.parse(JSON.stringify(orders)) as CakeOrderDTO[];
  return <CakeOrdersManager initial={initial} currency={settings.currency} />;
}
