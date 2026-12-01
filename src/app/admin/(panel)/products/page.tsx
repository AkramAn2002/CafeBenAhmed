import { Suspense } from "react";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { AdminSkeleton } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getCategories, getProducts, getSettings } from "@/lib/data";

export default function ProductsPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage();
  const [products, categories, settings] = await Promise.all([getProducts(), getCategories({ includeInactive: true }), getSettings()]);
  return <ProductsManager initial={products} categories={categories} currency={settings.currency} />;
}
