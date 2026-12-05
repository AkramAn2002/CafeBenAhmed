"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/client-api";

const items = [
  ["/admin", "Tableau de bord"],
  ["/admin/products", "Produits"],
  ["/admin/categories", "Catégories"],
  ["/admin/orders", "Commandes"],
  ["/admin/gateaux", "Gâteaux sur mesure"],
  ["/admin/tables", "Tables QR / NFC"],
  ["/admin/settings", "Paramètres"],
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Menu admin" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto md:mx-0 md:flex-col">
      {items.map(([href, label]) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-lg px-3 py-2.5 text-sm font-medium ${active ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await api("/api/auth/logout", "POST");
        router.replace("/admin/login");
        router.refresh();
      }}
      className="rounded-lg px-3 py-2 text-start text-sm text-white/75 hover:bg-white/10"
    >
      Se déconnecter
    </button>
  );
}
