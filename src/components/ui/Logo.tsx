import { logoRuns, SQUARE, STROKE } from "@/lib/monoline";

/**
 * The anujbuilds.dev wordmark, drawn in the same squared monoline letters as the footer wordmark:
 * ANUJ in paper, BUILDS in lilac. Height follows the className (width is automatic).
 * Decorative: give the link around it an accessible name.
 */
export function Logo({ className = "h-4" }: { className?: string }) {
  const { runs, width } = logoRuns();
  const pad = STROKE / 2;
  const colours: Record<string, string> = { anuj: "var(--color-fg)", builds: "var(--color-lilac)" };
  return (
    <svg aria-hidden viewBox={`${-pad} 0 ${width + STROKE} 100`} className={`w-auto ${className}`}>
      {runs.map((r) => (
        <g key={r.key} fill="none" stroke={colours[r.key]} strokeWidth={STROKE} strokeLinejoin="bevel" strokeLinecap="butt">
          {r.placed.map((l, i) => (
            <path key={i} d={l.d} transform={`translate(${l.at} 0)`} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** The mark on its own: the monoline A. Used for the icons. */
export const MARK = { d: SQUARE[0].d, w: SQUARE[0].w };
