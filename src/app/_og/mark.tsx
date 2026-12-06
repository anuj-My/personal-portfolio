import { logoRuns, SQUARE, STROKE } from "@/lib/monoline";

/** The logo as plain SVG for share images and icons (next/og draws inline SVG). */
export function MarkSvg({ size, colour = "#c4a8ff" }: { size: number; colour?: string }) {
  const A = SQUARE[0];
  const pad = STROKE / 2;
  return (
    <svg width={size} height={(size * 100) / (A.w + STROKE)} viewBox={`${-pad} 0 ${A.w + STROKE} 100`}>
      <path d={A.d} fill="none" stroke={colour} strokeWidth={STROKE} strokeLinejoin="bevel" strokeLinecap="butt" />
    </svg>
  );
}

export function WordmarkSvg({ height }: { height: number }) {
  const { runs, width } = logoRuns();
  const pad = STROKE / 2;
  const colours: Record<string, string> = { anuj: "#eceae4", builds: "#c4a8ff" };
  const w = width + STROKE;
  return (
    <svg width={(height * w) / 100} height={height} viewBox={`${-pad} 0 ${w} 100`}>
      {runs.map((r) =>
        r.placed.map((l, i) => (
          <path key={r.key + i} d={l.d} transform={`translate(${l.at} 0)`} fill="none" stroke={colours[r.key]} strokeWidth={STROKE} strokeLinejoin="bevel" strokeLinecap="butt" />
        )),
      )}
    </svg>
  );
}
