"use client";

import { useRef, type CSSProperties } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ButtonLink } from "@/components/ui/Button";
import Magnetic from "@/components/ui/Magnetic";
import DustShimmer from "./DustShimmer";

/**
 * Poster hero: the headline spans edge to edge; the 3D object (stop 0) sits lower right
 * under PEOPLE. No shader background here, so the object is the only thing that moves.
 * Copy and actions sit small in the bottom corners; on scroll the lines slide apart.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // the intro itself is CSS (globals.css, .hero-char / .hero-fade), so it plays at first paint
        // instead of waiting for the JavaScript and the 3D to load
        // hover: letters near the cursor lift, tilt away from it and turn hollow, a wave that follows the
        // pointer (--p 0..1 closeness, --r tilt; drawn in globals.css .hero-char). Mouse and pen only.
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          const letters = gsap.utils.toArray<HTMLElement>(".hero-char", root.current);
          gsap.set(letters, { "--p": 0, "--r": 0, "--x": 0, "--y": 0 });
          const to = letters.map((el) => gsap.quickTo(el, "--p", { duration: 0.45, ease: "power3.out" }));
          const tilt = letters.map((el) => gsap.quickTo(el, "--r", { duration: 0.6, ease: "power3.out" }));
          // pushed out of the cursor's way, then springs back (elastic) when it moves on
          const px = letters.map((el) => gsap.quickTo(el, "--x", { duration: 0.7, ease: "elastic.out(1, 0.45)" }));
          const py = letters.map((el) => gsap.quickTo(el, "--y", { duration: 0.7, ease: "elastic.out(1, 0.45)" }));
          // the lines clip the letters for the rise-in; once it's done they may lift out of them
          const lines = gsap.utils.toArray<HTMLElement>(".hl-1, .hl-2, .hl-3", root.current);
          gsap.delayedCall(2, () => gsap.set(lines, { overflow: "visible" }));
          const h1 = root.current?.querySelector("h1");
          const move = (e: PointerEvent) => {
            const size = parseFloat(getComputedStyle(h1!).fontSize);
            const reach = size * 1.1;
            letters.forEach((el, i) => {
              const r = el.getBoundingClientRect();
              // measure from the letter's resting place, not where it has been pushed to
              const cx = r.left + r.width / 2 - (parseFloat(el.style.getPropertyValue("--x")) || 0);
              const cy = r.top + r.height / 2 - (parseFloat(el.style.getPropertyValue("--y")) || 0);
              const dx = cx - e.clientX;
              const dy = cy - e.clientY;
              const d = Math.hypot(dx, dy) || 1;
              const p = Math.max(0, 1 - d / reach);
              const push = p * p * size * 0.45;
              to[i](p);
              tilt[i](Math.sign(dx) * p * 16);
              px[i]((dx / d) * push);
              py[i]((dy / d) * push - p * size * 0.12);
            });
          };
          const leave = () => {
            [to, tilt, px, py].forEach((set) => set.forEach((f) => f(0)));
          };
          h1?.addEventListener("pointermove", move);
          h1?.addEventListener("pointerleave", leave);
        }
        gsap.to(".hero-cue-icon", { y: 6, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1 });

        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hl-1", { xPercent: -28, ease: "none", scrollTrigger: st });
        gsap.to(".hl-2", { xPercent: 28, ease: "none", scrollTrigger: st });
        gsap.to(".hl-3", { xPercent: -16, ease: "none", scrollTrigger: st });
        gsap.to(".hero-bottom", { opacity: 0, y: -40, ease: "none", scrollTrigger: { ...st, end: "40% top" } });
      });
    },
    { scope: root },
  );

  // each letter rises in turn: --i is its place across the whole headline
  const chars = (word: string, from: number) =>
    word.split("").map((ch, i) => (
      <span key={i} className="hero-char inline-block" style={{ "--i": from + i } as CSSProperties}>
        {ch}
      </span>
    ));

  return (
    <section ref={root} data-shape="0" className="relative flex min-h-svh flex-col justify-between overflow-x-clip pt-28 pb-8">
      <DustShimmer />
      <h1
        className="container-site font-display text-[clamp(3.6rem,0.6rem+10vw,10.5rem)] leading-[0.86] font-bold tracking-[-0.01em] uppercase"
        aria-label="Websites people remember."
      >
        <span aria-hidden className="flex flex-col">
          <span className="hl-1 block overflow-hidden pb-[0.06em] whitespace-nowrap">{chars("Websites", 0)}</span>
          <span className="hl-2 block self-end overflow-hidden pb-[0.06em] whitespace-nowrap">{chars("people", 8)}</span>
          <span className="hl-3 block overflow-hidden pb-[0.06em] whitespace-nowrap text-brand">{chars("remember.", 14)}</span>
        </span>
      </h1>

      <div className="hero-bottom container-site mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <p className="hero-fade max-w-sm text-lead text-fg-soft">
          I&apos;m Anuj Maurya, a web developer who turns interfaces into moments. Fast enough to feel instant, crafted
          enough to stay with you after the tab is closed.
        </p>
        <div className="hero-fade flex flex-wrap items-center gap-3">
          <Magnetic>
            <ButtonLink href="mailto:hello@anujbuilds.dev" size="lg" className="group">
              Get in touch
              <ArrowUpRight aria-hidden className="size-4.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </ButtonLink>
          </Magnetic>
          <ButtonLink href="/#work" size="lg" variant="secondary">
            See my work
          </ButtonLink>
        </div>
      </div>

      <a
        href="#intro"
        className="hero-cue absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-small text-muted hover:text-fg lg:flex"
      >
        Scroll
        <ArrowDown aria-hidden className="hero-cue-icon size-4" />
      </a>
    </section>
  );
}
