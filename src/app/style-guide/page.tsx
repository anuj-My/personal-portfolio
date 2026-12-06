import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Style guide — anujbuilds",
  robots: { index: false },
};

/* Class strings are written in full so Tailwind can see them. */
const colourGroups: { title: string; note: string; items: { name: string; hex: string; swatch: string; use: string }[] }[] = [
  {
    title: "Paper",
    note: "Warm off-white, like most award-winning light portfolios. Never cool grey.",
    items: [
      { name: "ground", hex: "#ECEAE4", swatch: "bg-ground", use: "Page background" },
      { name: "surface", hex: "#F6F5F1", swatch: "bg-surface", use: "Cards, inputs" },
      { name: "raised", hex: "#E2DFD7", swatch: "bg-raised", use: "Placeholders, subtle fills" },
      { name: "line", hex: "#D3CFC6", swatch: "bg-line", use: "Hairlines, card borders" },
      { name: "line-strong", hex: "#B5B0A6", swatch: "bg-line-strong", use: "Control borders" },
    ],
  },
  {
    title: "Ink",
    note: "Near-black with no blue tint. Also the main button colour.",
    items: [
      { name: "fg", hex: "#0E0E0D", swatch: "bg-fg", use: "Headings, body, main buttons (16.1:1)" },
      { name: "fg-soft", hex: "#3D3B37", swatch: "bg-fg-soft", use: "Paragraphs (9.3:1)" },
      { name: "muted", hex: "#64615B", swatch: "bg-muted", use: "Captions, meta (5.1:1)" },
    ],
  },
  {
    title: "Purple · lilac",
    note: "The brand colour, used as a fill: the 3D object, highlight blocks, button hover. Ink text on it.",
    items: [
      { name: "lilac", hex: "#C4A8FF", swatch: "bg-lilac", use: "Fills, 3D, hover (ink on it 9.6:1)" },
      { name: "lilac-soft", hex: "#E4D9FF", swatch: "bg-lilac-soft", use: "Tinted backgrounds, tags" },
      { name: "lilac-deep", hex: "#5A3DB5", swatch: "bg-lilac-deep", use: "Purple text on light floods only (never on the dark ground)" },
    ],
  },
  {
    title: "Opposite · acid yellow",
    note: "Purple's opposite. One loud moment per screen: a badge, a highlight, the contact button on night.",
    items: [{ name: "acid", hex: "#E3FF3B", swatch: "bg-acid", use: "Badges, highlights (ink on it 17.1:1)" }],
  },
  {
    title: "Night band",
    note: "One dark section per page at most: contact or footer.",
    items: [
      { name: "night", hex: "#0E0E0D", swatch: "bg-night", use: "Band background" },
      { name: "night-raised", hex: "#1A1A18", swatch: "bg-night-raised", use: "Cards on night" },
      { name: "night-line", hex: "#2B2A27", swatch: "bg-night-line", use: "Hairlines on night" },
      { name: "night-fg", hex: "#ECEAE4", swatch: "bg-night-fg", use: "Text on night (16.1:1)" },
      { name: "night-muted", hex: "#9C9890", swatch: "bg-night-muted", use: "Muted on night (6.7:1)" },
    ],
  },
];

const typeScale = [
  { token: "text-hero", spec: "44 → 88px · 1.02", sample: "Websites that work hard.", cls: "font-display text-hero font-semibold tracking-normal" },
  { token: "text-h2", spec: "32 → 56px · 1.05", sample: "Selected work", cls: "font-display text-h2 font-semibold tracking-normal" },
  { token: "text-h3", spec: "22 → 28px · 1.2", sample: "Booking site for a café", cls: "font-display text-h3 font-semibold" },
  { token: "text-lead", spec: "20px · 1.55", sample: "I design and build sites, tools and products that load fast.", cls: "text-lead text-fg-soft" },
  { token: "text-copy", spec: "17px · 1.65", sample: "Body copy. What the client needed, what I built, and what changed after launch.", cls: "text-copy text-fg-soft" },
  { token: "text-small", spec: "14px · 1.5", sample: "Captions, meta and form hints.", cls: "text-small text-muted" },
  { token: "font-mono", spec: "13px", sample: "next.js  three.js  gsap", cls: "font-mono text-[13px] text-muted" },
];

function Section({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-16">
      <div className="mb-10 max-w-2xl">
        <h2 className="font-display text-h3 font-semibold">{title}</h2>
        {intro && <p className="mt-2 text-copy text-fg-soft">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

export default function StyleGuidePage() {
  return (
    <div className="container-site pb-24">
      <header className="flex flex-col gap-4 pt-32 pb-20">
        <p className="font-display text-xl font-semibold tracking-normal">
          anuj<span className="text-brand">builds</span>
          <span className="text-muted">.dev</span>
        </p>
        <h1 className="font-display text-h2 font-semibold tracking-normal">Style guide</h1>
        <p className="max-w-xl text-lead text-fg-soft">
          Tokens live in <code className="font-mono text-[0.9em] text-fg">src/app/globals.css</code>. Warm paper, ink, lilac
          as the brand fill and acid yellow as the small opposite accent. Fonts are placeholders (Geist) until the pairing is chosen.
        </p>
      </header>

      {/* ---------- Colour ---------- */}
      <Section title="Colour" intro="Roughly 80% paper and ink, 15% lilac, 5% acid. The bar below is the target balance for any screen.">
        <div className="mb-14 flex h-3 overflow-hidden rounded-full" aria-hidden>
          <div className="w-[70%] bg-line" />
          <div className="w-[10%] bg-fg" />
          <div className="w-[15%] bg-lilac" />
          <div className="w-[5%] bg-acid" />
        </div>

        <div className="flex flex-col gap-14">
          {colourGroups.map((g) => (
            <div key={g.title}>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold">{g.title}</h3>
                <p className="text-small text-muted">{g.note}</p>
              </div>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {g.items.map((c) => (
                  <li key={c.name} className="flex flex-col gap-2">
                    <div className={`h-24 rounded-control border border-line ${c.swatch}`} />
                    <span className="font-medium">{c.name}</span>
                    <span className="font-mono text-[13px] text-muted">{c.hex}</span>
                    <span className="text-small text-fg-soft">{c.use}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- Type ---------- */}
      <Section title="Typography" intro="Fluid sizes clamp between mobile and desktop. Display face is a placeholder.">
        <div className="flex flex-col divide-y divide-line">
          {typeScale.map((t) => (
            <div key={t.token} className="grid gap-3 py-6 md:grid-cols-[180px_minmax(0,1fr)] md:items-baseline">
              <div className="flex flex-col">
                <span className="font-mono text-[13px] text-fg">{t.token}</span>
                <span className="text-small text-muted">{t.spec}</span>
              </div>
              <p className={`${t.cls} min-w-0 break-words`}>{t.sample}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- Buttons ---------- */}
      <Section title="Buttons" intro="Ink pill is the main action and turns lilac on hover. Lilac and acid pills are for secondary highlights.">
        <div className="flex flex-col gap-8">
          <div className="flex flex-wrap items-center gap-4">
            <Button>Email me about a project</Button>
            <Button variant="secondary">See the work</Button>
            <Button variant="lilac">Try the tool</Button>
            <Button variant="acid">New</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <ButtonLink href="#" size="lg">
              Large primary
            </ButtonLink>
            <ButtonLink href="#" size="lg" variant="secondary">
              Large secondary
            </ButtonLink>
          </div>
          <p className="text-small text-muted">
            Import from <code className="font-mono text-fg">@/components/ui/Button</code>: <code className="font-mono text-fg">Button</code>,{" "}
            <code className="font-mono text-fg">ButtonLink</code>, variants primary · secondary · lilac · acid · night, sizes md · lg.
          </p>
        </div>
      </Section>

      {/* ---------- Links, tags ---------- */}
      <Section title="Links and tags">
        <div className="flex flex-col gap-8">
          <p className="max-w-xl text-copy text-fg-soft">
            Inline links look like{" "}
            <a href="#" className="text-fg underline decoration-lilac decoration-2 underline-offset-4 hover:text-brand">
              this case study
            </a>{" "}
            and turn deep purple on hover.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-acid px-3 py-1 text-small font-medium text-ink">
              Live
            </span>
            <span className="rounded-full bg-lilac-soft px-3 py-1 text-small font-medium text-ink">Web app</span>
            <span className="rounded-full bg-raised px-3 py-1 text-small text-fg-soft">Concept project</span>
            <span className="rounded-full border border-line px-3 py-1 text-small text-fg-soft">Next.js</span>
          </div>
        </div>
      </Section>

      {/* ---------- Forms ---------- */}
      <Section title="Form controls">
        <form className="grid max-w-2xl gap-6 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-small font-medium text-fg">
            Your name
            <input
              type="text"
              placeholder="Jane"
              className="h-12 rounded-control border border-line-strong bg-surface px-4 text-copy font-normal text-fg placeholder:text-muted focus-visible:border-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-lilac-soft"
            />
          </label>
          <label className="flex flex-col gap-2 text-small font-medium text-fg">
            Email
            <input
              type="email"
              defaultValue="jane@"
              aria-invalid="true"
              aria-describedby="email-error"
              className="h-12 rounded-control border border-red-600 bg-surface px-4 text-copy font-normal text-fg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-100"
            />
            <span id="email-error" className="font-normal text-red-700">
              Enter a full email address.
            </span>
          </label>
          <label className="flex flex-col gap-2 text-small font-medium text-fg sm:col-span-2">
            What do you need?
            <textarea
              rows={4}
              placeholder="A few lines about the project"
              className="rounded-control border border-line-strong bg-surface p-4 text-copy font-normal text-fg placeholder:text-muted focus-visible:border-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-lilac-soft"
            />
          </label>
        </form>
      </Section>

      {/* ---------- Cards ---------- */}
      <Section title="Project card" intro="Screenshot first, then name, one line, tags. Real screenshots replace the placeholder.">
        <div className="grid gap-6 md:grid-cols-2">
          {["Live", "Concept project"].map((status) => (
            <a
              key={status}
              href="#"
              className="group flex flex-col gap-4 rounded-card border border-line bg-surface p-3 shadow-card transition-[box-shadow,transform] duration-300 ease-out hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="flex aspect-[16/10] items-center justify-center rounded-[14px] bg-raised text-small text-muted">
                [Screenshot]
              </div>
              <div className="flex flex-col gap-2 px-3 pb-3">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-h3 font-semibold group-hover:text-brand">[Project name]</h3>
                  {status === "Live" ? (
                    <span className="rounded-full bg-acid px-3 py-1 text-small font-medium text-ink">Live</span>
                  ) : (
                    <span className="rounded-full bg-raised px-3 py-1 text-small text-fg-soft">Concept</span>
                  )}
                </div>
                <p className="text-copy text-fg-soft">[One line: what it does and who it is for]</p>
              </div>
            </a>
          ))}
        </div>
      </Section>

      {/* ---------- Night band ---------- */}
      <Section title="Night band" intro="The one dark moment on a page, usually the contact section.">
        <div className="flex flex-col gap-6 rounded-card bg-night p-10 text-night-fg md:p-14">
          <h3 className="font-display text-h2 font-semibold tracking-normal">Have a project in mind?</h3>
          <p className="max-w-lg text-lead text-night-muted">Tell me what you need and I&apos;ll reply with next steps.</p>
          <div className="flex flex-wrap gap-4">
            <ButtonLink href="mailto:hello@anujbuilds.dev" variant="acid">
              hello@anujbuilds.dev
            </ButtonLink>
            <ButtonLink href="#" variant="night">
              See the work
            </ButtonLink>
          </div>
          <p className="text-small text-night-muted">
            Lilac and acid both read well as text on night:{" "}
            <span className="text-lilac">lilac link</span>, <span className="text-acid">taking new projects</span>.
          </p>
        </div>
      </Section>

      {/* ---------- Shape ---------- */}
      <Section title="Radius and depth">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "rounded-card · 20px", cls: "rounded-card border border-line bg-surface" },
            { label: "rounded-control · 12px", cls: "rounded-control border border-line bg-surface" },
            { label: "shadow-card", cls: "rounded-card bg-surface shadow-card" },
            { label: "shadow-lift (hover)", cls: "rounded-card bg-surface shadow-lift" },
          ].map((s) => (
            <div key={s.label} className="flex flex-col gap-3">
              <div className={`h-32 ${s.cls}`} />
              <span className="font-mono text-[13px] text-muted">{s.label}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- 3D ---------- */}
      <Section title="3D materials" intro="Colours the WebGL scene uses, kept in step with the tokens.">
        <ul className="grid gap-4 text-copy text-fg-soft md:grid-cols-3">
          <li className="rounded-card border border-line bg-surface p-6">
            <span className="mb-3 block h-10 w-10 rounded-full bg-lilac" />
            <strong className="text-fg">Main object</strong>: glossy lilac, meshPhysicalMaterial #C4A8FF, clearcoat 1.
          </li>
          <li className="rounded-card border border-line bg-surface p-6">
            <span className="mb-3 block h-10 w-10 rounded-full bg-acid" />
            <strong className="text-fg">Accent glass</strong>: MeshTransmissionMaterial tinted #E3FF3B, used once or twice per scene.
          </li>
          <li className="rounded-card border border-line bg-surface p-6">
            <span className="mb-3 block h-10 w-10 rounded-full border border-line bg-studio" />
            <strong className="text-fg">Studio</strong>: warm light environment #E7E4DE with soft strip lights for reflections.
          </li>
        </ul>
      </Section>

      {/* ---------- Rules ---------- */}
      <Section title="Rules">
        <div className="grid gap-6 md:grid-cols-2">
          <ul className="flex flex-col gap-3 rounded-card border border-line bg-surface p-8 text-copy text-fg-soft">
            <li className="font-semibold text-fg">Do</li>
            <li>Use tokens, never raw hex in components.</li>
            <li>One primary button per screen.</li>
            <li>Lilac and acid as fills with ink text; text-brand (lilac) when purple must be text on the dark ground.</li>
            <li>Label concept projects as concepts.</li>
            <li>Respect reduced motion; keep text in the HTML.</li>
          </ul>
          <ul className="flex flex-col gap-3 rounded-card border border-line bg-surface p-8 text-copy text-fg-soft">
            <li className="font-semibold text-fg">Don&apos;t</li>
            <li>Purple-to-blue gradient washes.</li>
            <li>Lilac or acid text on the light ground.</li>
            <li>Electric blue-violet or cool lavender greys.</li>
            <li>Spaced-out capital labels like &ldquo;01 / SERVICES&rdquo;.</li>
            <li>Emoji as icons.</li>
            <li>Invented clients, testimonials or numbers.</li>
          </ul>
        </div>
      </Section>
    </div>
  );
}
