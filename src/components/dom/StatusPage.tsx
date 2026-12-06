"use client";

import type { ReactNode } from "react";
import { Three } from "@/components/canvas/tunnel";
import Starfield from "@/components/canvas/Starfield";
import DustText from "@/components/canvas/DustText";

/*
 * Shared layout for the 404 and error pages: a huge word made of dust (canvas/DustText) over the
 * starfield and horizon glow, then a short heading, one line and the way back.
 * Without WebGL (or with reduced motion) the big word shows as a hollow lilac outline instead.
 */
export default function StatusPage({ big, title, line, actions, broken = false }: { big: string; title: ReactNode; line: ReactNode; actions: ReactNode; broken?: boolean }) {
  return (
    <>
      <div aria-hidden className="ambient-glow" />
      <Three>
        <Starfield />
        <DustText broken={broken} />
      </Three>
      <section className="container-site flex min-h-svh flex-col items-center justify-center gap-8 pt-28 pb-16 text-center">
        <p
          data-dust
          aria-hidden
          className="group font-display text-[clamp(7rem,2rem+22vw,20rem)] leading-[0.85] font-bold tracking-[-0.02em] text-transparent select-none [-webkit-text-stroke:1.5px_var(--color-lilac)] data-[live]:[-webkit-text-stroke:0]"
        >
          {big}
        </p>
        <div className="flex max-w-xl flex-col items-center gap-4">
          <h1 className="font-display text-h2 font-bold tracking-[-0.01em]">{title}</h1>
          <p className="text-lead text-fg-soft">{line}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>
      </section>
    </>
  );
}
