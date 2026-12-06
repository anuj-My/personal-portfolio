/*
 * ANUJBUILDS drawn as custom letters for the footer (after the Atmos footer), filled with a lilac
 * tint that fades down into the footer glow. Decorative: the brand name is in the page text elsewhere.
 * Variants are genuinely different letter designs; compare them on the temporary /wordmark page.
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

/** Soft geometric: true arcs and bowls instead of cut corners. */
const ARCH: Letter[] = [
  { w: 80, d: "M9,91 V40 A31,31 0 0 1 71,40 V91 M9,62 H71" }, // A
  { w: 80, d: "M9,91 V9 L71,91 V9" }, // N
  { w: 80, d: "M9,9 V60 A31,31 0 0 0 71,60 V9" }, // U
  { w: 70, d: "M9,64 A26,26 0 0 0 61,64 V9" }, // J
  { w: 82, d: "M9,9 H48 A20.5,20.5 0 0 1 48,50 H9 M9,50 H52 A20.5,20.5 0 0 1 52,91 H9 M9,9 V91" }, // B
  { w: 80, d: "M9,9 V60 A31,31 0 0 0 71,60 V9" }, // U
  { w: 18, d: "M9,9 V91" }, // I
  { w: 72, d: "M9,9 V91 H72" }, // L
  { w: 90, d: "M9,9 H40 A41,41 0 0 1 40,91 H9 Z" }, // D
  { w: 80, d: "M71,9 H29.5 A20.5,20.5 0 0 0 29.5,50 H50.5 A20.5,20.5 0 0 1 50.5,91 H9" }, // S
];

/** 5x7 bitmap for the dot-matrix and pixel variants ('#' = on). */
const BITMAP: string[][] = [
  [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"], // A
  ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"], // N
  ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."], // U
  ["....#", "....#", "....#", "....#", "#...#", "#...#", ".###."], // J
  ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."], // B
  ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."], // U
  ["#", "#", "#", "#", "#", "#", "#"], // I
  ["#....", "#....", "#....", "#....", "#....", "#....", "#####"], // L
  ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."], // D
  [".####", "#....", "#....", ".###.", "....#", "....#", "####."], // S
];

export type WordmarkVariant = "monoline" | "arch" | "dots" | "pixel" | "inline" | "extrude" | "stencil" | "type";

type Preset = { set?: Letter[]; stroke: number; gap: number; round?: boolean; fx?: "stencil" | "inline" | "extrude" };

const STROKED: Partial<Record<WordmarkVariant, Preset>> = {
  monoline: { set: SQUARE, stroke: 18, gap: 20 },
  arch: { set: ARCH, stroke: 18, gap: 30, round: true },
  inline: { set: SQUARE, stroke: 26, gap: 26, fx: "inline" },
  extrude: { set: SQUARE, stroke: 20, gap: 30, fx: "extrude" },
  stencil: { set: SQUARE, stroke: 26, gap: 22, fx: "stencil" },
};

function Tint({ id, y0 = 0, y1 = 100 }: { id: string; y0?: number; y1?: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={y0} x2="0" y2={y1}>
      <stop offset="0" stopColor="var(--color-lilac)" stopOpacity="0.92" />
      <stop offset="1" stopColor="var(--color-lilac-deep)" stopOpacity="0.55" />
    </linearGradient>
  );
}

export default function FooterWordmark({ className = "", variant = "monoline" }: { className?: string; variant?: WordmarkVariant }) {
  const id = `fw-${variant}`;

  // the real heading font, lowercase, set tight
  if (variant === "type") {
    return (
      <svg aria-hidden viewBox="0 0 1000 200" className={className}>
        <defs>
          <Tint id={id} y0={20} y1={185} />
        </defs>
        <text x="0" y="150" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="200" fontWeight={600} fill={`url(#${id})`} style={{ fontFamily: "var(--font-display)" }}>
          anujbuilds
        </text>
      </svg>
    );
  }

  // dot-matrix or pixel grid, like an LED sign
  if (variant === "dots" || variant === "pixel") {
    const cell = 100 / 7;
    const gap = cell * 1.4;
    let at = 0;
    const cells: { x: number; y: number }[] = [];
    BITMAP.forEach((rows) => {
      rows.forEach((row, y) => [...row].forEach((c, x) => c === "#" && cells.push({ x: at + x * cell, y: y * cell })));
      at += rows[0].length * cell + gap;
    });
    const width = at - gap;
    return (
      <svg aria-hidden viewBox={`0 0 ${width} 100`} className={className}>
        <defs>
          <Tint id={id} />
        </defs>
        <g fill={`url(#${id})`}>
          {cells.map((c, i) =>
            variant === "dots" ? (
              <circle key={i} cx={c.x + cell / 2} cy={c.y + cell / 2} r={cell * 0.36} />
            ) : (
              <rect key={i} x={c.x + 0.6} y={c.y + 0.6} width={cell - 1.2} height={cell - 1.2} />
            ),
          )}
        </g>
      </svg>
    );
  }

  const v = STROKED[variant]!;
  const set = v.set!;
  const placed = set.map((l, i) => ({ ...l, at: set.slice(0, i).reduce((sum, p) => sum + p.w + v.gap, 0) }));
  const width = placed[placed.length - 1].at + placed[placed.length - 1].w;
  const pad = v.stroke / 2;
  const depth = v.fx === "extrude" ? 14 : 0;
  const box = { x: -pad, y: -pad, w: width + pad * 2 + depth, h: 100 + pad * 2 + depth };
  const letters = (stroke: string, w: number, dx = 0, dy = 0) => (
    <g fill="none" stroke={stroke} strokeWidth={w} strokeLinejoin={v.round ? "round" : "bevel"} strokeLinecap={v.round ? "round" : "butt"} transform={`translate(${dx} ${dy})`}>
      {placed.map((l, i) => (
        <path key={i} d={l.d} transform={`translate(${l.at} 0)`} />
      ))}
    </g>
  );
  const masked = v.fx === "stencil" || v.fx === "inline";

  return (
    <svg aria-hidden viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className={className}>
      <defs>
        <Tint id={id} />
        {masked && (
          <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x={box.x} y={box.y} width={box.w} height={box.h}>
            {letters("#fff", v.stroke)}
            {/* stencil: two machined cuts through every stem */}
            {v.fx === "stencil" && (
              <>
                <rect x={box.x} y={30} width={box.w} height={5} fill="#000" />
                <rect x={box.x} y={65} width={box.w} height={5} fill="#000" />
              </>
            )}
            {/* inline: a hairline outline with a centre line, like a racing stripe */}
            {v.fx === "inline" && (
              <>
                {letters("#000", v.stroke - 6)}
                {letters("#fff", 4)}
              </>
            )}
          </mask>
        )}
      </defs>
      {/* extrude: stacked copies falling back into the dark, a solid face on top */}
      {v.fx === "extrude" &&
        Array.from({ length: 7 }, (_, k) => 7 - k).map((k) => (
          <g key={k} opacity={0.12 + (7 - k) * 0.05}>
            {letters("var(--color-lilac-deep)", v.stroke, k * 2, k * 2)}
          </g>
        ))}
      {masked ? <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={`url(#${id})`} mask={`url(#${id}-mask)`} /> : letters(`url(#${id})`, v.stroke)}
    </svg>
  );
}
