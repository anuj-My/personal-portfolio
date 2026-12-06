import type { Metadata } from "next";
import BackgroundsScene from "./BackgroundsScene";

/* TEMPORARY: background options. Delete this route once the backgrounds are placed. */

export const metadata: Metadata = { title: "Background options", robots: { index: false } };

const options = [
  {
    fx: "rays",
    name: "Falling rays",
    from: "Falling Rays",
    idea: "Light pulses falling down a fan of thin rays. Behind the hero it would read as light from above, with the particles drifting through it.",
  },
  {
    fx: "silk",
    name: "Silk waves",
    from: "Silk Waves",
    idea: "Slow draped silk in the lilac range. Calm enough to sit behind cards; a good fit for the Principles band.",
  },
  {
    fx: "grain",
    name: "Grain mass",
    from: "Grain Mass",
    idea: "Billowing sheets built from fine grain that drifts with the flow. Behind the Work cards it would feel like moving through a nebula.",
  },
  {
    fx: "ascii",
    name: "ASCII stream",
    from: "ASCII Stream",
    idea: "Characters flowing along streams out of a beam. Very 'developer'; best kept small, e.g. behind the footer wordmark.",
  },
] as const;

export default function BackgroundsPage() {
  return (
    <>
      <BackgroundsScene />
      <section className="container-site flex flex-col gap-6 pt-36 pb-16">
        <h1 className="text-h2 font-bold">Background options</h1>
        <p className="max-w-xl text-lead text-fg-soft">
          Four animated backgrounds, written from scratch for this site and drawn inside the same 3D scene as the particles. Pick the ones you like and where they
          should go.
        </p>
      </section>
      {options.map((o, i) => (
        <section key={o.fx} data-fx={o.fx} className="relative flex min-h-[85svh] items-end">
          <div className="container-site pb-14">
            <div className="glass max-w-md rounded-card p-6">
              <p className="text-small text-muted">Inspired by React Bits {o.from}</p>
              <h2 className="mt-1 font-display text-h3 font-semibold tracking-normal">
                {i + 1}. {o.name}
              </h2>
              <p className="mt-3 text-copy text-fg-soft">{o.idea}</p>
            </div>
          </div>
        </section>
      ))}
      <div className="h-32" />
    </>
  );
}
