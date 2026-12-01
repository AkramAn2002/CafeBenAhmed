import { Suspense } from "react";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { AdminSkeleton } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getCategories } from "@/lib/data";

export default function CategoriesPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage();
  return <CategoriesManager initial={await getCategories({ includeInactive: true })} />;
}
