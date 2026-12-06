"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** The horizon glow (see .ambient-glow): full in the hero, softer once you start reading. */
export default function AmbientGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.fromTo(
      ref.current,
      { opacity: 1 },
      { opacity: 0.45, ease: "none", scrollTrigger: { start: 0, end: () => window.innerHeight * 0.9, scrub: true } },
    );
  });
  return <div ref={ref} aria-hidden className="ambient-glow" />;
}
