"use client";

import { useRef } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ButtonLink } from "@/components/ui/Button";
import Magnetic from "@/components/ui/Magnetic";

/**
 * Acid closing screen + stop 4 (the particles become an ink "@" on the right). Text is always ink.
 * The section sits at z -10, under the fixed canvas (z -1), so the @ draws on top of the acid.
 * On the way in it rises as a rounded card and opens to full bleed; the section above stays dark.
 */
export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          root.current,
          { clipPath: "inset(0% 6% 0% 6% round 56px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 15%", scrub: true },
          },
        );
        gsap.from(".ct-line > span", {
          yPercent: 110,
          duration: 1.3,
          ease: "power4.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 60%" },
        });
        gsap.from(".ct-fade", {
          y: 30,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.1,
          delay: 0.4,
          scrollTrigger: { trigger: root.current, start: "top 60%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="contact" data-shape="5" className="relative -z-10 flex min-h-svh items-center bg-acid py-32 text-ink">
      <div className="container-site flex flex-col gap-12">
        {/* phones: the particle @ is pinned to this box (canvas/ParticleMorph), so it scrolls with the section */}
        <div data-at aria-hidden className="-mb-4 aspect-square w-40 self-center md:hidden" />
        <h2 className="max-w-4xl font-display text-mega font-extrabold tracking-[-0.01em]">
          <span className="ct-line block overflow-hidden pb-[0.06em]">
            <span className="block">Let&apos;s make</span>
          </span>
          <span className="ct-line block overflow-hidden pb-[0.06em]">
            <span className="block">something unforgettable.</span>
          </span>
        </h2>
        <p className="ct-fade max-w-md text-lead text-ink/75">Hiring, collaborating, or just want to talk shop? My inbox is open, and every message gets a real reply.</p>
        <div className="ct-fade flex flex-wrap items-center gap-4">
          <Magnetic>
            <ButtonLink href="mailto:hello@anujbuilds.dev" size="lg" variant="ink" className="group">
              Get in touch
              <ArrowUpRight aria-hidden className="size-4.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </ButtonLink>
          </Magnetic>
          <a
            href="mailto:hello@anujbuilds.dev"
            className="inline-flex items-center gap-2 text-lead font-medium underline decoration-ink/30 decoration-2 underline-offset-[6px] transition-colors hover:decoration-ink"
          >
            <Mail aria-hidden className="size-5" />
            hello@anujbuilds.dev
          </a>
        </div>
      </div>
    </section>
  );
}
