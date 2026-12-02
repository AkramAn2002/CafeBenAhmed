"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";

type Photo = { src: string; alt: string };

/** Collage de photos en profondeur : chaque photo bouge à sa vitesse quand la souris se déplace (effet 3D). */
export function HeroCollage({ main, a, b, c, badge }: { main: Photo; a: Photo; b: Photo; c: Photo; badge: string }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });

  return (
    <div
      className="relative mx-auto aspect-[5/6] w-full max-w-[560px] [perspective:1200px]"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <Layer x={sx} y={sy} depth={18} className="absolute left-[18%] top-[4%] w-[56%] rotate-[-2deg]" delay={0}>
        <Img p={main} className="aspect-[3/4.4] rounded-[2rem]" />
      </Layer>
      <Layer x={sx} y={sy} depth={42} className="absolute left-0 top-[46%] w-[36%] rotate-[-7deg]" delay={0.12}>
        <Img p={b} className="aspect-[3/4] rounded-[1.5rem] border-[6px] border-white" />
      </Layer>
      <Layer x={sx} y={sy} depth={55} className="absolute right-0 top-[12%] w-[34%] rotate-[6deg]" delay={0.22}>
        <Img p={a} className="aspect-square rounded-[1.5rem] border-[6px] border-white" />
      </Layer>
      <Layer x={sx} y={sy} depth={34} className="absolute bottom-0 right-[6%] w-[33%] rotate-[4deg]" delay={0.32}>
        <Img p={c} className="aspect-[3/4] rounded-[1.5rem] border-[6px] border-white" />
      </Layer>
      {/* Badge tournant */}
      <Layer x={sx} y={sy} depth={70} className="absolute bottom-[8%] left-[30%] w-[24%]" delay={0.45}>
        <div className="relative aspect-square">
          <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
            </defs>
            <circle cx="100" cy="100" r="99" fill="var(--accent)" />
            <text fill="var(--bg)" fontSize="15" fontWeight="600" letterSpacing="2">
              <textPath href="#ring" textLength="484" lengthAdjust="spacing">FAIT MAISON · BEN AHMED · FAIT MAISON · BEN AHMED ·</textPath>
            </text>
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={badge} alt="" className="absolute inset-[26%] h-[48%] w-[48%] rounded-full" />
        </div>
      </Layer>
    </div>
  );
}

function Layer({ x, y, depth, className, delay, children }: { x: MotionValue<number>; y: MotionValue<number>; depth: number; className: string; delay: number; children: React.ReactNode }) {
  const tx = useTransform(x, (v) => v * depth);
  const ty = useTransform(y, (v) => v * depth);
  return (
    <motion.div style={{ x: tx, y: ty }} className={className}>
      <div className="hero-pop" style={{ animationDelay: `${2.75 + delay}s` }}>
        <div className="float" style={{ animationDelay: `${delay * 4}s` }}>
          {children}
        </div>
      </div>
    </motion.div>
  );
}

function Img({ p, className }: { p: Photo; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={p.src} alt={p.alt} className={`w-full object-cover shadow-[0_30px_60px_-20px_rgba(47,43,37,.45)] ${className}`} />
  );
}
