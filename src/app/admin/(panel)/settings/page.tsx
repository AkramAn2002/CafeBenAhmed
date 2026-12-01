import { Suspense } from "react";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { AdminSkeleton } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export default function SettingsPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage();
  return <SettingsForm initial={await getSettings()} />;
}
