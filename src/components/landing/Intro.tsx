"use client";

import { useState } from "react";

/**
 * Ouverture animée (≈ 3 s) : le fond passe de l'or de l'enseigne aux couleurs du logo,
 * le badge apparaît, puis le rideau se lève. Entièrement en CSS (fonctionne même avant le JS) ;
 * le bouton « Passer » ou un clic l'interrompt. Désactivée si « réduire les animations » est actif.
 */
export function Intro({ logo, line, from }: { logo: string; line: string; from: readonly string[] }) {
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return (
    <div
      className="intro"
      style={{ ["--c0" as string]: from[0], ["--c1" as string]: from[1] }}
      onAnimationEnd={(e) => e.animationName === "intro-out" && setGone(true)}
      onClick={() => setGone(true)}
      aria-hidden
    >
      <div className="intro-wash" />
      <div className="intro-center">
        <svg className="intro-ring" viewBox="0 0 200 200" aria-hidden>
          <circle cx="100" cy="100" r="96" />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" className="intro-logo" />
      </div>
      <p className="intro-line">{line}</p>
      <button type="button" className="intro-skip" onClick={() => setGone(true)}>
        Passer
      </button>
    </div>
  );
}
