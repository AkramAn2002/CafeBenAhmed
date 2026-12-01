import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuClient } from "@/components/menu/MenuClient";
import { ThemeStyle } from "@/components/site/ThemeStyle";
import { getCategories, getProducts, getSettings, getTables } from "@/lib/data";

export const metadata: Metadata = { title: "Menu" };

export default function MenuPage({ searchParams }: PageProps<"/menu">) {
  return (
    <Suspense fallback={<MenuSkeleton />}>
      <MenuContent searchParams={searchParams} />
    </Suspense>
  );
}

async function MenuContent({ searchParams }: { searchParams: PageProps<"/menu">["searchParams"] }) {
  const sp = await searchParams;
  const requested = Number(Array.isArray(sp.table) ? sp.table[0] : sp.table);
  const [settings, categories, products, tables] = await Promise.all([getSettings(), getCategories(), getProducts(), getTables()]);
  // Le numéro de table (QR / NFC) n'est accepté que s'il existe et est actif.
  const table = settings.features.tableService && tables.some((t) => t.active && t.number === requested) ? requested : null;
  const visible = products.filter((p) => categories.some((c) => c._id === p.category));

  return (
    <>
      <ThemeStyle theme={settings.theme} />
      <MenuClient settings={settings} categories={categories} products={visible} table={table} />
    </>
  );
}

function MenuSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8" aria-busy="true">
      <div className="mb-6 h-10 w-1/2 rounded bg-line" />
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="mb-3 h-24 rounded-2xl bg-line" />
      ))}
    </div>
  );
}
