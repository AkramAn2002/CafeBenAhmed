"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { ChevronDown, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";

type Props = {
  label: string;
  name: string;
  description: string;
  image: string;
  price: string;
  until: number; // heure de fin de l'offre (0-24), heure du Maroc
  timeZone: string;
  href: string;
};

const onResize = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};
const getVh = () => window.innerHeight;
const getVw = () => window.innerWidth;

const tick = (cb: () => void) => {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
};

function minutesLeft(until: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return until * 60 - (h * 60 + m);
}

/**
 * Badge suspendu à un cordon (comme un badge de salon) pour le menu du jour ou une promotion.
 * Il tombe à l'ouverture, se balance, et on peut l'attraper et le lâcher pour le faire osciller.
 */
export function PromoBadge({
  label,
  name,
  description,
  image,
  price,
  until,
  timeZone,
  href,
}: Props) {
  const [open, setOpen] = useState(true);
  const vh = useSyncExternalStore(onResize, getVh, () => 800);
  const vw = useSyncExternalStore(onResize, getVw, () => 1200);
  const left = useSyncExternalStore(
    tick,
    () => minutesLeft(until, timeZone),
    () => null,
  );
  const rotate = useMotionValue(0);
  const smooth = useSpring(rotate, { stiffness: 400, damping: 30 });
  const shadow = useTransform(
    smooth,
    (r) => `${-r * 0.8}px 30px 50px -18px rgba(30,22,14,.55)`,
  );
  const anchor = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  if (left !== null && left <= 0) return null;
  // Longueur du cordon : longue quand le badge est ouvert, courte (sous l'en-tête) quand il est rangé.
  const strap = open ? Math.round(vh * (vw >= 640 ? 0.44 : 0.34)) : 104;
  const swing = () =>
    animate(rotate, [0, 10, -7, 4, -2, 0], { duration: 2.2, ease: "easeOut" });

  const angleFrom = (e: React.PointerEvent) => {
    const r = anchor.current?.getBoundingClientRect();
    if (!r) return 0;
    const ax = r.left + r.width / 2;
    const ay = r.top;
    const deg = (Math.atan2(e.clientX - ax, e.clientY - ay) * 180) / Math.PI;
    return Math.max(-55, Math.min(55, -deg));
  };

  return (
    <div
      ref={anchor}
      className="pointer-events-none fixed right-4 top-0 z-30 w-[220px] sm:right-8 sm:w-[258px]"
      aria-live="polite"
    >
      <motion.div
        className="pointer-events-auto origin-top touch-none select-none"
        style={{ rotate: smooth }}
        initial={{ y: "-110%" }}
        animate={{ y: 0 }}
        transition={{ delay: 3.6, type: "spring", stiffness: 70, damping: 11 }}
        onAnimationComplete={swing}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("a,button")) return;
          dragging.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          rotate.set(angleFrom(e));
        }}
        onPointerMove={(e) => dragging.current && rotate.set(angleFrom(e))}
        onPointerUp={() => {
          if (!dragging.current) return;
          dragging.current = false;
          // on lâche : balancement amorti comme un pendule
          animate(rotate, 0, {
            type: "spring",
            stiffness: 38,
            damping: 3.2,
            mass: 1.2,
          });
        }}
      >
        {/* Cordon */}
        <motion.div
          className="mx-auto flex w-7 justify-center overflow-hidden bg-accent shadow-[inset_-3px_0_0_rgba(0,0,0,.15)] sm:w-8"
          initial={false}
          animate={{ height: strap }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
        >
          <span className="whitespace-nowrap py-3 text-[10px] font-bold uppercase tracking-[0.3em] text-white/85 [writing-mode:vertical-rl]">
            Délices Makroum ✦ {label} ✦ Délices Makroum ✦ {label} ✦ Délices
            Makroum
          </span>
        </motion.div>
        {/* Attache */}
        <div className="relative z-10 mx-auto -mt-1 h-5 w-12 rounded-b-lg rounded-t-sm bg-gradient-to-b from-[#d8d2c6] to-[#a59d8f] shadow" />

        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.div
              key="badge"
              initial={{ opacity: 0, y: -30, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: -60,
                scale: 0.85,
                transition: { duration: 0.35 },
              }}
              style={{ boxShadow: shadow }}
              className="relative -mt-2 cursor-grab overflow-hidden rounded-3xl border border-white/10 bg-[var(--fg)] text-[var(--bg)] active:cursor-grabbing"
            >
              <div
                className="mx-auto mt-3 h-2 w-12 rounded-full bg-black/40"
                aria-hidden
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer l’offre"
                className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                <X size={14} aria-hidden />
              </button>
              <div className="px-4 pb-4 pt-3">
                <span className="inline-block rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                  ☀ {label}
                </span>
                {image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image}
                    alt={name}
                    draggable={false}
                    className="pointer-events-none mt-3 aspect-[16/10] w-full rounded-2xl object-cover"
                  />
                )}
                <h3 className="mt-3 font-display text-xl leading-tight sm:text-2xl">
                  {name}
                </h3>
                {description && (
                  <p className="mt-1 line-clamp-2 text-xs text-white/65">
                    {description}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-white/20 px-3 py-2">
                  <span className="font-display text-2xl font-semibold text-[color-mix(in_oklab,var(--accent)_55%,white)]">
                    {price}
                  </span>
                  {left !== null && (
                    <span className="text-right text-[11px] leading-tight text-white/70">
                      Encore
                      <br />
                      <b className="text-sm text-white">
                        {Math.floor(left / 60)}h{" "}
                        {String(left % 60).padStart(2, "0")}min
                      </b>
                    </span>
                  )}
                </div>
                <Link
                  href={href}
                  className="mt-3 flex h-11 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-white transition hover:brightness-110"
                >
                  Je le veux
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.button
              key="tag"
              type="button"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onClick={() => {
                setOpen(true);
                setTimeout(swing, 450);
              }}
              aria-label="Afficher le menu du jour"
              className="mx-auto -mt-1 flex items-center gap-1.5 rounded-full bg-[var(--fg)] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_12px_24px_-10px_rgba(30,22,14,.6)]"
            >
              ☀ {label} <ChevronDown size={14} aria-hidden />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
