import { ArrowUp, ArrowUpRight } from "lucide-react";
import FooterParticles from "./FooterParticles";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line pt-16 pb-8">
      {/* under the shared canvas (z -1), so the particle wordmark shows on top of the glow */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-ground bg-[radial-gradient(120%_70%_at_50%_125%,var(--color-lilac-deep)_0%,color-mix(in_oklab,var(--color-lilac-deep)_35%,transparent)_45%,transparent_78%)]" />
      <div className="container-site flex flex-col gap-16">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <p className="max-w-sm text-lead text-fg-soft">Interfaces people remember. Designed and built by Anuj Maurya.</p>
          <ul className="flex flex-col gap-3 text-[15px] md:items-end">
            <li>
              <a href="mailto:hello@anujbuilds.dev" className="group inline-flex items-center gap-1.5 text-fg hover:text-brand">
                hello@anujbuilds.dev
                <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </li>
            <li>
              <a href="https://github.com/anuj-My" target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 text-fg hover:text-brand">
                GitHub
                <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com/in/anuj-my/" target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 text-fg hover:text-brand">
                LinkedIn
                <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </li>
          </ul>
        </div>

        <FooterParticles />

        <div className="flex items-center justify-between gap-4 border-t border-line pt-6 text-small text-muted">
          <span>© 2026 anujbuilds.dev</span>
          <a href="#top" className="group inline-flex items-center gap-1.5 hover:text-fg">
            Back to top
            <ArrowUp aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
