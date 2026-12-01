import { Suspense } from "react";
import { TablesManager } from "@/components/admin/TablesManager";
import { AdminSkeleton } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getTables } from "@/lib/data";
import { siteUrl } from "@/lib/format";

export default function TablesPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage();
  return <TablesManager initial={await getTables()} baseUrl={siteUrl()} />;
}
