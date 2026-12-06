"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Logo } from "@/components/ui/Logo";

const links = [
  { href: "/#work", label: "Projects" },
  { href: "/#skills", label: "Skills" },
  { href: "/#experience", label: "Experience" },
  { href: "/#lab", label: "Lab" },
];

/** Narrow glass pill. Slides away while scrolling down, returns on scroll up. */
export default function Header() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      // the drop-in on load is CSS (.header-drop in globals.css), so it shows before the JavaScript runs
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const hide = self.direction === 1 && self.scroll() > 160;
          gsap.to(el, { yPercent: hide ? -160 : 0, duration: 0.5, ease: "power3.out", overwrite: "auto" });
        },
      });
      // keyboard users tabbing back to the nav: bring the header back even if the page scrolled it away
      const show = () => gsap.to(el, { yPercent: 0, duration: 0.3, ease: "power3.out", overwrite: "auto" });
      el.addEventListener("focusin", show);
      return () => {
        st.kill();
        el.removeEventListener("focusin", show);
      };
    },
    { scope: root },
  );

  return (
    <header ref={root} className="fixed inset-x-0 top-4 z-40 px-4">
      {/* progressive blur across the top of the screen: content scrolling under the header softens
          into it (three layers, each blurrier and masked shorter, so the edge has no line) */}
      <div aria-hidden className="header-blur pointer-events-none absolute inset-x-0 -top-4 -z-10 h-28">
        <span />
        <span />
        <span />
      </div>
      <div className="header-drop glass mx-auto flex h-14 max-w-[900px] items-center justify-between gap-4 rounded-full pr-1.5 pl-5">
        <Link href="/" aria-label="anujbuilds.dev, home" className="py-2">
          <Logo className="h-[15px]" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <ul className="hidden items-center md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded-full px-3.5 py-2 text-[15px] text-fg-soft transition-colors hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <a
            href="mailto:hello@anujbuilds.dev"
            className="group inline-flex h-11 items-center gap-1.5 rounded-full bg-fg pr-3.5 pl-4.5 text-[15px] font-medium text-ground transition-colors hover:bg-lilac hover:text-ink"
          >
            Let&apos;s talk
            <ArrowUpRight
              aria-hidden
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>
        </nav>
      </div>
    </header>
  );
}
