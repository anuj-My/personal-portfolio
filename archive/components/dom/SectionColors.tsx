"use client";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Section colour floods. Any <section data-bg="ice|peach|acid|lilac"> fades the
 * whole page background (<html> --page-bg) to that colour while it holds the
 * middle of the screen, then back to the theme ground. The 3D canvas is
 * transparent, so the scene stays visible on top of the colour.
 */
const FLOODS = ["ice", "peach", "acid", "lilac"] as const;

function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export default function SectionColors() {
  useGSAP(() => {
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduce ? 0 : 0.6;
    let active = 0;

    const toColour = (name: string) => {
      gsap.to(html, { "--page-bg": cssVar(`--color-${name}`), duration, ease: "power2.out", overwrite: true });
    };
    const toGround = () => {
      // Tween to the current theme ground, then drop the override so a theme switch still applies.
      gsap.to(html, {
        "--page-bg": cssVar("--ground"),
        duration,
        ease: "power2.out",
        overwrite: true,
        onComplete: () => {
          if (active === 0) html.style.removeProperty("--page-bg");
        },
      });
    };

    const sections = gsap.utils.toArray<HTMLElement>("section[data-bg]");
    const triggers = sections
      .filter((el) => (FLOODS as readonly string[]).includes(el.dataset.bg ?? ""))
      .map((el) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: (self) => {
            active += self.isActive ? 1 : -1;
            if (self.isActive) toColour(el.dataset.bg!);
            else if (active === 0) toGround();
          },
        }),
      );

    return () => {
      triggers.forEach((t) => t.kill());
      html.style.removeProperty("--page-bg");
    };
  });

  return null;
}
