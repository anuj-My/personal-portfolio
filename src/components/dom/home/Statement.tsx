"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const TEXT =
  "Most of the web is forgotten before it finishes loading. I build the other kind: fast, clear, and with one detail you keep thinking about. Code is the medium. Feeling is the point.";
const LOUD = new Set(["other", "Feeling"]);

/** Manifesto: words light up one by one as you scroll (the particles swirl between shapes behind it). */
export default function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".st-word",
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 60%", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="intro" className="flex min-h-[80svh] items-center py-32">
      <div className="container-site">
        <p className="max-w-4xl font-display text-[clamp(1.9rem,1rem+2.6vw,3.6rem)] leading-[1.1] font-semibold tracking-[-0.01em]">
          {TEXT.split(" ").map((w, i) => (
            <span key={i} className={`st-word inline-block pr-[0.25em] ${LOUD.has(w) ? "text-brand" : ""}`}>
              {w}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
