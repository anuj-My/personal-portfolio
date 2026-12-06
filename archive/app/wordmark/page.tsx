import type { Metadata } from "next";
import FooterWordmark, { type WordmarkVariant } from "@/components/dom/FooterWordmark";

/* TEMPORARY: footer wordmark options. Delete this route once one is picked. */

export const metadata: Metadata = { title: "Wordmark options", robots: { index: false } };

const options: { v: WordmarkVariant; name: string; note: string }[] = [
  { v: "monoline", name: "Monoline", note: "The current one. Squared letters with cut corners, even strokes. Closest to Atmos." },
  { v: "arch", name: "Arch", note: "Real curves instead of cut corners: round bowls, arched A, soft ends. Friendlier and more human." },
  { v: "dots", name: "Dot matrix", note: "Built from dots like an LED sign, the same dots the 3D particles are made of." },
  { v: "pixel", name: "Pixel", note: "A square-pixel grid. Blunt, playful, a nod to screens and code." },
  { v: "inline", name: "Inline", note: "A thin outline with a line running through the middle of every stroke. Retro, like a racing stripe." },
  { v: "extrude", name: "Extruded", note: "The monoline letters with depth falling back into the dark. Ties the footer to the 3D." },
  { v: "stencil", name: "Stencil", note: "Heavy strokes with two machined cuts through every stem. Engineered, industrial." },
  { v: "type", name: "Clash, lowercase", note: "No custom letters: the site's heading font, lowercase and tight. Matches the header wordmark." },
];

export default function WordmarkPage() {
  return (
    <section className="container-site flex flex-col gap-10 pt-36 pb-24">
      <div className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-h2 font-bold">Wordmark options</h1>
        <p className="text-lead text-fg-soft">Eight different letter designs, each shown on the footer glow at footer width.</p>
      </div>
      <ul className="flex flex-col gap-8">
        {options.map((o, i) => (
          <li
            key={o.v}
            className="flex flex-col gap-8 overflow-hidden rounded-card border border-line bg-ground bg-[radial-gradient(120%_70%_at_50%_125%,var(--color-lilac-deep)_0%,color-mix(in_oklab,var(--color-lilac-deep)_35%,transparent)_45%,transparent_78%)] px-8 pt-8 pb-12"
          >
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-h3 font-semibold tracking-normal">
                {i + 1}. {o.name}
              </h2>
              <p className="text-copy text-fg-soft">{o.note}</p>
            </div>
            <FooterWordmark variant={o.v} className="block h-auto w-full" />
          </li>
        ))}
      </ul>
    </section>
  );
}
