"use client";

import { useState } from "react";
import Reveal from "@/components/dom/Reveal";
import Magnetic from "@/components/ui/Magnetic";
import SectionHead from "./SectionHead";

/*
 * The Lab: small live experiments, each built from things this site actually does.
 * The first tile is the site's own particle object: as you leave the Journey it scatters into a
 * swarm that follows your cursor here (canvas/ParticleMorph, stop 4, pinned to [data-swarm]);
 * clicking reshapes it (the tile's data-pick is read every frame).
 * Then the tool marquee closes the section.
 */

const SHAPES = ["Swarm", "Prism", "Sprout", "Stack", "At sign"];
const stack = ["Next.js", "React", "TypeScript", "Three.js", "WebGL", "GSAP", "Tailwind CSS", "Blender"];

function MarqueeRow({ reverse = false }: { reverse?: boolean }) {
  const items = [...stack, ...stack];
  return (
    <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <ul aria-hidden={reverse} className={`flex w-max shrink-0 items-center ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}>
        {items.map((s, i) => (
          <li key={i} className="flex items-center gap-8 pr-8 font-display text-[clamp(2rem,1.2rem+3vw,4rem)] font-extrabold tracking-[-0.01em]">
            <span className={i % 2 ? "text-fg" : "text-transparent [-webkit-text-stroke:1.5px_var(--fg)]"}>{s}</span>
            <span aria-hidden className="size-3 rounded-full bg-lilac" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Note({ title, line, tools }: { title: string; line: string; tools: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="font-display text-h3 font-semibold tracking-normal">{title}</h3>
      <p className="max-w-sm text-copy text-fg-soft">{line}</p>
      <p className="text-small text-muted">Built with {tools}</p>
    </div>
  );
}

const tile = "reveal relative flex flex-col justify-between gap-6 overflow-hidden rounded-card border border-line p-6 md:p-8";

export default function Lab() {
  const [pick, setPick] = useState(0);
  const word = "Hover me";

  return (
    <section id="lab" data-shape="4" className="py-32 md:py-44">
      <Reveal className="container-site flex flex-col gap-16">
        <SectionHead
          title={
            <>
              The <span className="text-brand">lab</span>
            </>
          }
          line="Small experiments I build to learn, test and show off a little. Everything here is live, so poke it."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {/* 1. the swarm: the site's particles, now yours to play with */}
          <button
            type="button"
            data-swarm
            data-pick={pick}
            aria-label={`Swarm: reshape it. Current shape: ${SHAPES[pick]}`}
            onClick={() => setPick((p) => (p + 1) % SHAPES.length)}
            className={`${tile} min-h-[440px] cursor-pointer text-left md:col-span-2 md:row-span-2 md:min-h-[560px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand`}
          >
            <span className="self-end rounded-full border border-line px-3.5 py-1.5 text-small text-fg" aria-live="polite">
              {SHAPES[pick]}
            </span>
            <Note title="Swarm" line="The object that followed you down this page, now following your cursor. Click to reshape it." tools="Three.js and GLSL" />
          </button>

          {/* 2. dust type: real text sampled into particles (canvas/DustText) */}
          <div className={`${tile} min-h-[260px]`}>
            <p
              data-dust="lab"
              aria-hidden
              className="group mx-auto font-display text-[clamp(4rem,3rem+3vw,6rem)] leading-none font-bold text-transparent select-none [-webkit-text-stroke:1px_var(--color-lilac)] data-[live]:[-webkit-text-stroke:0]"
            >
              hello
            </p>
            <Note title="Dust type" line="Any text, sampled from the real font into points that part around your cursor." tools="Canvas 2D and WebGL" />
          </div>

          {/* 3. magnetic button */}
          <div className={`${tile} min-h-[260px]`}>
            <div className="flex flex-1 items-center justify-center py-6">
              <Magnetic strength={0.5}>
                <span className="inline-flex h-14 items-center rounded-full bg-lilac px-8 text-base font-medium text-ink">Pull me</span>
              </Magnetic>
            </div>
            <Note title="Magnetic" line="A button that leans toward your pointer before you touch it, then springs back." tools="GSAP" />
          </div>

          {/* 4. split letters */}
          <div className={`${tile} group/letters md:col-span-3 md:flex-row md:items-end`}>
            <p className="font-display text-[clamp(3rem,2rem+5vw,7rem)] leading-none font-bold tracking-[-0.01em]">
              <span className="sr-only">{word}</span>
              {[...word].map((ch, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="inline-block transition-[transform,color] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/letters:-translate-y-[0.18em] group-hover/letters:text-brand motion-reduce:transition-none"
                  style={{ transitionDelay: `${i * 35}ms` }}
                >
                  {ch === " " ? " " : ch}
                </span>
              ))}
            </p>
            <Note title="Split letters" line="Each letter moves on its own beat, so one word becomes a little wave." tools="CSS" />
          </div>
        </div>
      </Reveal>

      <div className="mt-24 flex flex-col gap-4" aria-label="Tools I build with">
        <ul className="sr-only">
          {stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div aria-hidden className="flex flex-col gap-4">
          <MarqueeRow />
          <MarqueeRow reverse />
        </div>
      </div>
    </section>
  );
}
