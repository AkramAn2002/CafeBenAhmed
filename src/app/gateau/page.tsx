import type { Metadata } from "next";
import { Suspense } from "react";
import { CakeConfigurator } from "@/components/cake/CakeConfigurator";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ThemeStyle } from "@/components/site/ThemeStyle";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Créez votre gâteau",
  description: "Composez votre gâteau sur mesure, voyez-le en photo, et l'atelier le réalise à la main.",
};

export default function CakePage() {
  return (
    <Suspense fallback={<div className="mx-auto h-[70vh] max-w-6xl animate-pulse rounded-3xl bg-line/60 p-8" aria-busy="true" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const settings = await getSettings();
  return (
    <>
      <ThemeStyle theme={settings.theme} />
      <SiteHeader settings={settings} />
      <CakeConfigurator currency={settings.currency} deliveryFee={settings.deliveryFee} />
    </>
  );
}
