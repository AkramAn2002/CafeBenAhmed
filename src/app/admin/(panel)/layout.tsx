import Link from "next/link";
import { AdminNav, LogoutButton } from "@/components/admin/AdminNav";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg md:flex-row">
      <aside className="flex shrink-0 flex-col gap-2 bg-brand p-4 text-white md:sticky md:top-0 md:h-dvh md:w-60 md:p-5">
        <div className="flex items-center justify-between md:block">
          <Link href="/admin" className="font-display text-2xl font-bold">Espace gérant</Link>
          <div className="md:hidden"><LogoutButton /></div>
        </div>
        <AdminNav />
        <div className="mt-auto hidden md:flex md:flex-col md:gap-2">
          <Link href="/menu" target="_blank" className="rounded-lg px-3 py-2 text-sm text-white/75 hover:bg-white/10">Voir le menu ↗</Link>
          <LogoutButton />
          <span className="px-3 text-xs text-white/50">Support : Akram &amp; Salma</span>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
