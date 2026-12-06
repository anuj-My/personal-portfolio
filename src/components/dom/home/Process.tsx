"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useLenis } from "lenis/react";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { JOURNEY_LAYERS, journeyCamera } from "@/lib/journey";
import { ButtonLink } from "@/components/ui/Button";

/* Experience: roles and dates are facts from Anuj's background (check before launch); lines are portfolio copy. Oldest first: you travel through time. */
const chapters: {
  year: string;
  title: string;
  role: string;
  when: string;
  line: string;
  tools?: string[];
  cta?: boolean;
}[] = [
  {
    year: "2024",
    title: "The Web Plant",
    role: "Frontend Developer, Delhi",
    when: "Feb 2024 – Mar 2026",
    line: "Two years turning Figma designs into responsive interfaces, and building custom HubSpot CMS themes, modules and HubDB-driven pages.",
    tools: ["Figma", "HubSpot CMS", "HubDB", "Responsive UI"],
  },
  {
    year: "2026",
    title: "Tech Prizm",
    role: "Frontend Developer, Noida",
    when: "Jun 2026 – now",
    line: "Shipping production Next.js sites with booking and payment flows, and pushing their speed, SEO and accessibility, alongside designers and back-end developers.",
    tools: ["Next.js", "Booking and payments", "SEO", "Accessibility"],
  },
  {
    year: "Next",
    title: "Your team?",
    role: "Open to the right role or project",
    when: "From here",
    line: "The road keeps going. If you're building something that should feel as good as it works, I'd like to hear about it.",
    cta: true,
  },
];

/** Layers in depth order: the title first, then one per chapter. */
const LAYERS = JOURNEY_LAYERS; // the title + one per chapter

/**
 * Depth of layer i when the camera is at c (both in layer steps): d > 0 is ahead, d < 0 has passed.
 * Ahead, layers wait in the distance, faint; at d = 0 they're in focus; past it they rush by and fade.
 */
function layerStyle(i: number, c: number, hint = 0.12) {
  const d = i - c;
  const z = d > 0 ? -d * 1500 : -d * 950;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  // ahead: full in focus, a faint hint one step away, gone beyond that
  const ahead =
    d < 0.15
      ? 1
      : d < 0.9
        ? 1 - (1 - hint) * ((d - 0.15) / 0.75)
        : hint * (1 - clamp((d - 0.9) / 0.5));
  const passed = 1 - clamp(-d / 0.45);
  const opacity = d >= 0 ? ahead : passed;
  // depth of field: ahead is a little soft, a passing layer motion-blurs as it rushes by
  const blur =
    d >= 0 ? Math.min(5, Math.max(0, d - 0.15) * 7) : Math.min(14, -d * 30);
  return {
    transform: `translate3d(0,0,${z.toFixed(1)}px)`,
    opacity: opacity.toFixed(3),
    blur,
    focused: Math.abs(d) < 0.35,
  };
}

const subscribeMotion = (cb: () => void) => {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/**
 * Experience as a flight through depth: the section pins, so the page stops moving; scrolling pushes
 * the camera forward (canvas/Starfield reads the same progress from lib/journey, so the stars stream
 * past) and each chapter flies out of the distance into focus, then rushes past as the next arrives.
 * With reduced motion it is a plain list.
 */
export default function Process() {
  const still = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  return still ? <JourneyList /> : <JourneyFlight />;
}

function Title() {
  return (
    <>
      <h2 className="font-display text-mega font-bold tracking-[-0.01em]">
        The <span className="text-brand">journey</span>
      </h2>
      <p className="max-w-sm text-lead text-fg-soft">
        Where I&apos;ve been building, and what I built there. Keep scrolling to
        travel through it.
      </p>
    </>
  );
}

function Chapter({ c }: { c: (typeof chapters)[number] }) {
  return (
    <>
      <p className="text-copy text-muted">{c.when}</p>
      <h3 className="font-display text-[clamp(2.6rem,1.4rem+4vw,6rem)] leading-[0.95] font-semibold tracking-[-0.01em]">
        {c.title}
      </h3>
      <p className="text-lead text-brand">{c.role}</p>
      <p className="max-w-md text-copy text-fg-soft">{c.line}</p>
      {c.tools && (
        <ul className="flex flex-wrap gap-2 pt-2">
          {c.tools.map((t) => (
            <li
              key={t}
              className="rounded-full border border-line px-3.5 py-1.5 text-small text-fg"
            >
              {t}
            </li>
          ))}
        </ul>
      )}
      {c.cta && (
        <div className="pt-2">
          <ButtonLink href="/#contact" size="lg">
            Get in touch
            <ArrowUpRight aria-hidden className="size-4" />
          </ButtonLink>
        </div>
      )}
    </>
  );
}

function JourneyFlight() {
  const section = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const tilt = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const lenis = useLenis();

  useGSAP(
    () => {
      const apply = (p: number) => {
        // hold each layer in focus for a while, fly between them
        const c = journeyCamera(p);
        // on phones every layer shares one column, so the faint hint of the next one would sit behind the text
        const hint = window.innerWidth < 768 ? 0 : 0.12;
        layers.current.forEach((el, i) => {
          if (!el) return;
          const s = layerStyle(i, c, hint);
          el.style.transform = s.transform;
          el.style.opacity = s.opacity;
          el.style.filter =
            s.blur > 0.2 ? `blur(${s.blur.toFixed(1)}px)` : "none";
          el.style.visibility = Number(s.opacity) < 0.01 ? "hidden" : "visible";
          el.style.pointerEvents = s.focused ? "auto" : "none";
        });
        // step bars fill as you travel toward each chapter
        bars.current.forEach((el, i) => {
          if (el)
            el.style.transform = `scaleX(${Math.min(1, Math.max(0, c - i)).toFixed(3)})`;
        });
        setActive(Math.round(c) - 1);
      };
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      });
      apply(st.progress);

      // the whole stage leans toward the pointer, so the depth stays alive while a chapter holds
      const rx = gsap.quickTo(tilt.current, "rotationX", {
        duration: 0.9,
        ease: "power3.out",
      });
      const ry = gsap.quickTo(tilt.current, "rotationY", {
        duration: 0.9,
        ease: "power3.out",
      });
      const move = (e: PointerEvent) => {
        ry(((e.clientX / window.innerWidth) * 2 - 1) * 5);
        rx(-((e.clientY / window.innerHeight) * 2 - 1) * 3.5);
      };
      const fine = window.matchMedia("(pointer: fine)").matches;
      if (fine) window.addEventListener("pointermove", move);
      return () => {
        st.kill();
        window.removeEventListener("pointermove", move);
      };
    },
    { scope: section },
  );

  // fly to chapter i
  const go = (i: number) => {
    const el = section.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    const top =
      el.getBoundingClientRect().top +
      window.scrollY +
      span * ((i + 1) / (LAYERS - 1));
    if (lenis) lenis.scrollTo(top, { duration: 1.6 });
    else window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section
      ref={section}
      id="experience"
      data-shape="3"
      data-journey
      aria-label="The journey"
      className="relative h-[420svh]"
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        {/* the depth stage */}
        <div className="relative flex-1 [perspective:1000px] [perspective-origin:50%_45%]">
          <div
            ref={tilt}
            className="absolute inset-0 [transform-style:preserve-3d]"
          >
            {Array.from({ length: LAYERS }, (_, i) => {
              const s = layerStyle(i, 0);
              const c = chapters[i - 1];
              const right = i % 2 === 0; // chapters alternate sides, so each one arrives from a new place
              return (
                <div
                  key={i}
                  ref={(el) => {
                    layers.current[i] = el;
                  }}
                  className="absolute inset-0 flex items-center will-change-[transform,opacity]"
                  style={{ transform: s.transform, opacity: Number(s.opacity) }}
                >
                  <div
                    className={`container-site flex ${i === 0 ? "justify-center text-center" : right ? "justify-end" : "justify-start"}`}
                  >
                    {i === 0 ? (
                      <div className="flex flex-col items-center gap-6">
                        <Title />
                      </div>
                    ) : (
                      <div className="relative flex max-w-2xl flex-col gap-4">
                        {/* the year, huge and hollow, sits a little deeper than the text */}
                        <span
                          aria-hidden
                          className="pointer-events-none absolute -top-[0.55em] -left-[0.06em] -z-10 font-display text-[clamp(7rem,4rem+12vw,16rem)] leading-none font-bold text-transparent opacity-40 [-webkit-text-stroke:1px_var(--color-lilac)]"
                        >
                          {c.year}
                        </span>
                        <Chapter c={c} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* steps: where you are, and a way to fly to a chapter */}
        <div className="container-site pb-8 md:pb-12">
          <ol className="grid grid-cols-3 gap-4">
            {chapters.map((c, i) => (
              <li key={c.title}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={active === i ? "step" : undefined}
                  className="group relative flex w-full flex-col items-start gap-1 border-t border-line pt-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                >
                  <span
                    aria-hidden
                    ref={(el) => {
                      bars.current[i] = el;
                    }}
                    className="absolute -top-px left-0 h-px w-full origin-left scale-x-0 bg-brand"
                  />
                  <span
                    className={`text-small transition-colors ${active === i ? "text-brand" : "text-muted group-hover:text-fg-soft"}`}
                  >
                    {c.year}
                  </span>
                  <span
                    className={`font-display text-copy font-semibold md:text-lead transition-colors ${active === i ? "text-fg" : "text-fg-soft group-hover:text-fg"}`}
                  >
                    {c.title}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function JourneyList() {
  return (
    <section id="experience" data-shape="3" className="py-32 md:py-44">
      <div className="container-site flex flex-col gap-16">
        <div className="flex flex-col gap-6">
          <Title />
        </div>
        <ol className="flex flex-col">
          {chapters.map((c) => (
            <li
              key={c.title}
              className="flex flex-col gap-4 border-t border-line py-10"
            >
              <Chapter c={c} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
