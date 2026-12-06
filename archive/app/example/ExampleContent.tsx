"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScrollStore } from "@/lib/store";
import { Three } from "@/components/canvas/tunnel";
import ExampleScene from "./ExampleScene";

/** Reference pattern: DOM content + 3D sent into the persistent canvas + scroll-driven motion. */
const sections = [
  { title: "Smooth scroll", body: "Lenis runs on GSAP's ticker, so ScrollTrigger and the 3D scene read the same scroll value every frame." },
  { title: "Scroll-driven 3D", body: "Scroll progress lives in a zustand store; the scene reads it in useFrame without re-rendering React." },
  { title: "Glass material", body: "The small spheres use MeshTransmissionMaterial with a little chromatic aberration." },
  { title: "Pointer parallax", body: "Move the mouse and the scene tilts. Text stays plain HTML, readable and indexable." },
];

export default function ExampleContent() {
  const root = useRef<HTMLDivElement>(null);
  const progress = useScrollStore((s) => s.progress);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-line", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.12 });
        gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
          gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 80%" } });
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <Three>
        <ExampleScene />
      </Three>

      <div className="fixed inset-x-0 top-0 z-50 h-0.5 bg-line">
        <div className="h-full bg-lilac" style={{ width: `${progress * 100}%` }} />
      </div>

      <section className="container-site flex min-h-svh flex-col justify-center">
        <h1 className="font-display text-hero leading-[1.02] font-semibold tracking-normal">
          <span className="block overflow-hidden"><span className="hero-line block">Stack check.</span></span>
          <span className="block overflow-hidden"><span className="hero-line block text-brand">Scroll down.</span></span>
        </h1>
      </section>

      {sections.map((s, i) => (
        <section key={s.title} className={`container-site flex min-h-svh items-center ${i % 2 ? "justify-start" : "justify-end"}`}>
          <div className="reveal max-w-md rounded-card border border-line bg-surface/80 p-8 backdrop-blur-md">
            <h2 className="mb-3 text-2xl font-semibold">{s.title}</h2>
            <p className="text-fg-soft">{s.body}</p>
          </div>
        </section>
      ))}

      <section className="container-site flex min-h-[60vh] items-center justify-center">
        <p className="reveal text-2xl font-semibold">Everything works.</p>
      </section>
    </div>
  );
}
