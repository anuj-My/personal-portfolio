"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import MediaCarousel, { type Media } from "./MediaCarousel";

export type Project = {
  name: string;
  kind: string;
  line: string;
  tags: string[];
  year?: string;
  live?: boolean;
  href?: string;
  /** One item = a still (or video); several = a carousel. Empty = placeholder. */
  media?: Media[];
  /** Width / height of the media, e.g. "1270 / 760". The frame matches it so nothing is cropped. */
  aspect?: string;
};

/**
 * Project card: rises out of depth as it scrolls in (scrubbed, on its <li> so it never fights the
 * hover tilt), media wipes in, the name rises letter by letter and the tags pop in. On hover the card
 * tilts toward the pointer, a lilac glow follows the cursor, the screenshot zooms a touch and a
 * "View" bubble follows the cursor over the parts that open the project.
 * The title is the link (stretched over the text); carousel controls stay clickable.
 */
export default function WorkCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const media = project.media ?? [];
  const aspect = project.aspect ?? "1270 / 760";
  const external = project.href?.startsWith("http");
  const linkProps = external ? { target: "_blank", rel: "noopener" } : {};
  const sizes = featured ? "(min-width: 1024px) 760px, 100vw" : "(min-width: 768px) 600px, 100vw";

  useGSAP(
    (_, contextSafe) => {
      const card = root.current;
      if (!card || !contextSafe) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // the card lies back in the distance and stands up as it comes into view
        const slot = card.parentElement;
        if (slot)
          gsap.fromTo(
            slot,
            { rotationX: 16, y: 160, scale: 0.9, opacity: 0, transformOrigin: "50% 100%" },
            { rotationX: 0, y: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: slot, start: "top bottom", end: "top 60%", scrub: 0.8 } },
          );
        gsap.from(card.querySelectorAll(".wc-ch"), {
          yPercent: 110,
          rotate: 6,
          duration: 1,
          ease: "power4.out",
          stagger: 0.025,
          scrollTrigger: { trigger: card, start: "top 70%" },
        });
        gsap.from(card.querySelectorAll(".wc-tag"), {
          scale: 0.6,
          opacity: 0,
          duration: 0.6,
          ease: "back.out(2.2)",
          stagger: 0.06,
          delay: 0.35,
          scrollTrigger: { trigger: card, start: "top 70%" },
        });
        const m = card.querySelector(".wc-media");
        gsap.fromTo(
          m,
          { clipPath: "inset(100% 0% 0% 0% round 16px)", scale: 1.05 },
          { clipPath: "inset(0% 0% 0% 0% round 16px)", scale: 1, duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: card, start: "top 85%" } },
        );
        gsap.from(card.querySelectorAll(".wc-text"), {
          y: 24,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: card, start: "top 75%" },
        });
      });

      mm.add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
        const bubble = card.querySelector<HTMLElement>(".wc-bubble");
        const rx = gsap.quickTo(card, "rotationX", { duration: 0.7, ease: "power3.out" });
        const ry = gsap.quickTo(card, "rotationY", { duration: 0.7, ease: "power3.out" });
        const bx = gsap.quickTo(bubble, "x", { duration: 0.45, ease: "power3.out" });
        const by = gsap.quickTo(bubble, "y", { duration: 0.45, ease: "power3.out" });
        let shown = false;
        const show = (on: boolean) => {
          if (on === shown) return;
          shown = on;
          gsap.to(bubble, on ? { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" } : { scale: 0.4, opacity: 0, duration: 0.3 });
        };
        const move = contextSafe((e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 6);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
          bx(e.clientX - r.left);
          by(e.clientY - r.top);
          card.style.setProperty("--mx", `${e.clientX - r.left}px`);
          card.style.setProperty("--my", `${e.clientY - r.top}px`);
          // no "View" over the carousel: there the pointer drives the slides
          show(!!project.href && !(e.target as Element).closest("[data-no-link]"));
        });
        const leave = contextSafe(() => {
          rx(0);
          ry(0);
          show(false);
        });
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        return () => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: root },
  );

  const frame =
    media.length > 0 ? (
      <MediaCarousel media={media} aspect={aspect} sizes={sizes} />
    ) : (
      <div
        className="flex items-center justify-center rounded-[16px] bg-[linear-gradient(135deg,var(--color-lilac-soft),var(--color-ice))] text-small text-ink/60"
        style={{ aspectRatio: aspect }}
      >
        [Screenshot]
      </div>
    );

  return (
    <article
      ref={root}
      className={`group relative h-full rounded-card border border-line bg-surface/70 p-3 ${featured ? "lg:grid lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:items-center lg:gap-4" : ""} backdrop-blur-sm transition-colors duration-300 [transform-style:preserve-3d] hover:border-line-strong`}
    >
      {/* cursor glow: a soft lilac light under the pointer */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-card opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,50%),color-mix(in_oklab,var(--color-lilac)_14%,transparent),transparent_70%)]"
      />
      <div className="wc-media relative z-20 [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-[cubic-bezier(.22,1,.36,1)] group-hover:[&_img]:scale-[1.03]">
        {media.length > 1 || !project.href ? (
          <div data-no-link>{frame}</div>
        ) : (
          <a href={project.href} {...linkProps} tabIndex={-1} aria-hidden className="block">
            {frame}
          </a>
        )}
      </div>

      <div className={`relative flex flex-col gap-3 px-3 pt-5 pb-3 ${featured ? "lg:gap-4 lg:px-6 lg:py-6" : ""}`}>
        <div className="wc-text flex items-center justify-between gap-4 text-small text-muted">
          <span>{project.kind}</span>
          {project.year && <span className="font-mono">{project.year}</span>}
        </div>
        <div className="wc-text flex items-start justify-between gap-4">
          <h3 className="overflow-hidden pb-[0.08em] font-display text-h3 font-semibold tracking-normal transition-colors group-hover:text-brand">
            {project.href ? (
              <a href={project.href} {...linkProps} className="after:absolute after:inset-0 after:content-['']">
                <Letters text={project.name} />
              </a>
            ) : (
              <Letters text={project.name} />
            )}
          </h3>
          {project.live && <span className="shrink-0 rounded-full bg-acid px-3 py-1 text-small font-medium text-ink">Live</span>}
        </div>
        <p className="wc-text text-copy text-fg-soft">{project.line}</p>
        <ul className="wc-text flex flex-wrap gap-2">
          {project.tags.map((t) => (
            <li key={t} className="wc-tag rounded-full border border-line px-3 py-1 text-small text-fg-soft">
              {t}
            </li>
          ))}
        </ul>
      </div>

      {/* cursor bubble */}
      <span
        aria-hidden
        className="wc-bubble pointer-events-none absolute top-0 left-0 z-30 flex size-24 -translate-x-1/2 -translate-y-1/2 scale-[0.4] items-center justify-center gap-1 rounded-full bg-lilac text-small font-medium text-ink opacity-0"
      >
        View <ArrowUpRight className="size-4" />
      </span>
    </article>
  );
}

/** The project name split into letters for the rise-in; screen readers get the plain name. */
function Letters({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {[...text].map((ch, i) => (
          <span key={i} className="wc-ch inline-block">
            {ch === " " ? " " : ch}
          </span>
        ))}
      </span>
    </>
  );
}
