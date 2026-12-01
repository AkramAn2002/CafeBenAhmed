"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-[2rem] bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]" />,
});

/** Scène 3D chargée uniquement côté navigateur, avec respect de « réduire les animations ». */
export function Hero3D({ primary, accent }: { primary: string; accent: string }) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return <HeroScene primary={primary} accent={accent} reducedMotion={reduced} />;
}
