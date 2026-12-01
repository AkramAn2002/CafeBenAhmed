"use client";

import dynamic from "next/dynamic";
import { Component, useSyncExternalStore, type ReactNode } from "react";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => <Placeholder pulse />,
});

function Placeholder({ pulse = false }: { pulse?: boolean }) {
  return (
    <div
      aria-hidden
      className={`h-full w-full rounded-[2rem] bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklab,var(--accent)_28%,transparent),transparent_65%)] ${pulse ? "animate-pulse" : ""}`}
    />
  );
}

/** Si la 3D plante (WebGL indisponible, pilote graphique…), on affiche un visuel simple au lieu de casser la page. */
class SafeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Placeholder /> : this.props.children;
  }
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const noop = () => () => {};
let webglCache: boolean | undefined;
const getWebgl = () => (webglCache ??= webglAvailable());

function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scène 3D chargée uniquement côté navigateur, avec respect de « réduire les animations ». */
export function Hero3D({ primary, accent }: { primary: string; accent: string }) {
  const reduced = useSyncExternalStore(subscribeMotion, getReduced, () => false);
  const canRender = useSyncExternalStore(noop, getWebgl, () => null);

  if (!canRender) return <Placeholder pulse={canRender === null} />;
  return (
    <SafeBoundary>
      <HeroScene primary={primary} accent={accent} reducedMotion={reduced} />
    </SafeBoundary>
  );
}
