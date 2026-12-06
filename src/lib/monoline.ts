/*
 * The anujbuilds letters: squared monoline with cut corners (after the Atmos footer). One design used
 * by the logo (ui/Logo), the icons (app/icon, app/apple-icon), the share image and the footer
 * wordmark (dom/FooterWordmark + canvas/FooterWord). 100-unit cap height, strokes centred 9 units in,
 * drawn with stroke-width 18, butt caps and bevel joins.
 */

export type Letter = { w: number; d: string };

/** Squared monoline with cut corners (100-unit cap height, strokes centred 9 units in). */
export const SQUARE: Letter[] = [
  { w: 80, d: "M9,91 V35 L35,9 H71 V91 M9,58 H71" }, // A
  { w: 80, d: "M9,91 V9 L71,91 V9" }, // N
  { w: 80, d: "M9,9 V77 L23,91 H57 L71,77 V9" }, // U
  { w: 70, d: "M9,64 V77 L23,91 H47 L61,77 V9" }, // J
  { w: 80, d: "M9,91 V9 H55 L69,23 V36 L59,50 L71,62 V77 L57,91 H9 Z M18,50 H59" }, // B
  { w: 80, d: "M9,9 V77 L23,91 H57 L71,77 V9" }, // U
  { w: 18, d: "M9,9 V91" }, // I
  { w: 72, d: "M9,9 V91 H72" }, // L
  { w: 80, d: "M9,9 V91 H51 L71,71 V29 L51,9 Z" }, // D
  { w: 80, d: "M72,9 H23 L9,23 V36 L23,50 H57 L71,64 V77 L57,91 H8" }, // S
];

export const STROKE = 18;

/** Lays letters out left to right; returns each letter's x and the total width. */
export function layout(letters: Letter[], gap: number) {
  let x = 0;
  const placed = letters.map((l) => {
    const at = x;
    x += l.w + gap;
    return { ...l, at };
  });
  return { placed, width: x - gap };
}

/** The wordmark in two coloured runs: ANUJ, BUILDS */
export function logoRuns(gap = 24) {
  const [A, N, U, J, B, U2, I, L, D, S] = SQUARE;
  const runs = [
    { key: "anuj", letters: [A, N, U, J] },
    { key: "builds", letters: [B, U2, I, L, D, S] },
  ];
  let x = 0;
  const out = runs.map((r) => {
    const { placed, width } = layout(r.letters, gap);
    const run = { key: r.key, placed: placed.map((p) => ({ ...p, at: p.at + x })) };
    x += width + gap;
    return run;
  });
  return { runs: out, width: x - gap };
}
