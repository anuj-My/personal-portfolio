import type { Metadata } from "next";

/* TEMPORARY: logo options. Delete this route once a logo is picked. */

export const metadata: Metadata = { title: "Logo options", robots: { index: false } };

const LILAC = "#c4a8ff";
const MID = "#8f6fe0";
const DEEP = "#5a3db5";
const ACID = "#e3ff3b";
const ACID_MID = "#b8d020";
const ACID_DEEP = "#8fa312";
const PAPER = "#eceae4";
const INK = "#0e0e0d";

type Voxel = { x: number; y: number; z: number; acid?: boolean; s?: number };

/** Isometric voxels as SVG polygons, painted back to front. */
function Iso({ voxels, size = 120, unit = 30 }: { voxels: Voxel[]; size?: number; unit?: number }) {
  const P = (x: number, y: number, z: number) => [(x - y) * unit * 0.866, (x + y) * unit * 0.5 - z * unit];
  const pts = (a: number[][]) => a.map((p) => p.join(",")).join(" ");
  const sorted = [...voxels].sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z));
  const all = voxels.flatMap((v) => {
    const s = v.s ?? 1;
    return [P(v.x, v.y, v.z), P(v.x + s, v.y + s, v.z), P(v.x, v.y, v.z + s), P(v.x + s, v.y, v.z + s), P(v.x, v.y + s, v.z + s)];
  });
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const pad = unit * 0.15;
  return (
    <svg viewBox={`${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`} width={size} height={size} aria-hidden>
      {sorted.map((v, i) => {
        const s = v.s ?? 1;
        const { x, y, z } = v;
        const [top, left, right] = v.acid ? [ACID, ACID_MID, ACID_DEEP] : [LILAC, MID, DEEP];
        return (
          <g key={i} strokeLinejoin="round" stroke={INK} strokeWidth={unit * 0.04}>
            <polygon fill={left} points={pts([P(x, y + s, z), P(x + s, y + s, z), P(x + s, y + s, z + s), P(x, y + s, z + s)])} />
            <polygon fill={right} points={pts([P(x + s, y, z), P(x + s, y + s, z), P(x + s, y + s, z + s), P(x + s, y, z + s)])} />
            <polygon fill={top} points={pts([P(x, y, z + s), P(x + s, y, z + s), P(x + s, y + s, z + s), P(x, y + s, z + s)])} />
          </g>
        );
      })}
    </svg>
  );
}

/** Cube with "a" on its left face and "b" on its right face. */
function LetterCube({ size = 120 }: { size?: number }) {
  const u = 60;
  const P = (x: number, y: number, z: number) => [(x - y) * u * 0.866, (x + y) * u * 0.5 - z * u];
  const pts = (a: number[][]) => a.map((p) => p.join(",")).join(" ");
  const [lx, ly] = P(0, 1, 1); // left face top-left
  const [rx, ry] = P(1, 1, 1); // right face top-left
  return (
    <svg viewBox={`${-u * 0.95} ${-u * 1.05} ${u * 1.9} ${u * 2.1}`} width={size} height={size} aria-hidden>
      <g strokeLinejoin="round" stroke={INK} strokeWidth={2}>
        <polygon fill={MID} points={pts([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)])} />
        <polygon fill={DEEP} points={pts([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)])} />
        <polygon fill={LILAC} points={pts([P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)])} />
      </g>
      <g transform={`matrix(${0.866 * u},${0.5 * u},0,${u},${lx},${ly})`}>
        <text x="0.5" y="0.74" textAnchor="middle" fontSize="0.82" fontWeight="700" fill={PAPER} className="font-display">
          a
        </text>
      </g>
      <g transform={`matrix(${0.866 * u},${-0.5 * u},0,${u},${rx},${ry})`}>
        <text x="0.5" y="0.74" textAnchor="middle" fontSize="0.82" fontWeight="700" fill={ACID} className="font-display">
          b
        </text>
      </g>
    </svg>
  );
}

/** Flat pixel monogram "ab" made of rounded blocks. */
function PixelAB({ size = 120 }: { size?: number }) {
  const a = ["0110", "0001", "0111", "1001", "0111"];
  const b = ["1000", "1000", "1110", "1001", "1110"];
  const cells: { x: number; y: number; c: string }[] = [];
  a.forEach((row, y) => row.split("").forEach((v, x) => v === "1" && cells.push({ x, y, c: LILAC })));
  b.forEach((row, y) => row.split("").forEach((v, x) => v === "1" && cells.push({ x: x + 5, y, c: x === 0 && y === 0 ? ACID : PAPER })));
  return (
    <svg viewBox="-0.3 -0.3 9.6 5.6" width={size} height={(size * 5.6) / 9.6} aria-hidden>
      {cells.map((c, i) => (
        <rect key={i} x={c.x + 0.06} y={c.y + 0.06} width={0.88} height={0.88} rx={0.22} fill={c.c} />
      ))}
    </svg>
  );
}

type Option = { n: number; name: string; idea: string; mark: (size: number) => React.ReactNode; wordmark?: boolean };

const options: Option[] = [
  {
    n: 1,
    name: "The missing block",
    idea: "A cube of blocks with its last piece dropping in, in acid. Says 'builds' and matches the hero cube exactly.",
    mark: (s) => (
      <Iso
        size={s}
        voxels={[
          { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 },
          { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }, { x: 0, y: 1, z: 1 },
          { x: 1, y: 1, z: 1.55, acid: true },
        ]}
      />
    ),
  },
  {
    n: 2,
    name: "Letter cube",
    idea: "One block carrying your initials, a on one face, b on the other. A monogram that is also the 3D object.",
    mark: (s) => <LetterCube size={s} />,
  },
  {
    n: 3,
    name: "Pixel ab",
    idea: "Your initials drawn with the same rounded blocks the site is made of. Flat, so it stays sharp at favicon size.",
    mark: (s) => <PixelAB size={s} />,
  },
  {
    n: 4,
    name: "Step up",
    idea: "Three columns of blocks climbing, with the top block in acid. Reads as building up and as growth.",
    mark: (s) => (
      <Iso
        size={s}
        voxels={[
          { x: 0, y: 0, z: 0 },
          { x: 1, y: 0, z: 0 }, { x: 1, y: 0, z: 1 },
          { x: 2, y: 0, z: 0 }, { x: 2, y: 0, z: 1 }, { x: 2, y: 0, z: 2, acid: true },
        ]}
      />
    ),
  },
  {
    n: 5,
    name: "Wordmark with a block",
    idea: "Type only, with a single block as the full stop. The quietest option: the 3D does the talking.",
    wordmark: true,
    mark: (s) => (
      <span className="font-display font-semibold tracking-[-0.01em]" style={{ fontSize: s * 0.3, color: PAPER }}>
        anuj<span style={{ color: LILAC }}>builds</span>
        <span className="ml-[0.08em] inline-block size-[0.24em] rounded-[0.05em] align-baseline" style={{ background: ACID }} />
      </span>
    ),
  },
  {
    n: 6,
    name: "Single block",
    idea: "One glossy block, nothing else. Like the Apple of blocks: minimal, scales to anything, owns the idea.",
    mark: (s) => <Iso size={s} voxels={[{ x: 0, y: 0, z: 0 }]} />,
  },
];

function Lockup({ o }: { o: Option }) {
  if (o.wordmark) return <>{o.mark(160)}</>;
  return (
    <span className="flex items-center gap-3">
      {o.mark(44)}
      <span className="font-display text-[28px] font-semibold tracking-[-0.01em]" style={{ color: PAPER }}>
        anuj<span style={{ color: LILAC }}>builds</span>
      </span>
    </span>
  );
}

export default function LogosPage() {
  return (
    <>
      <section className="container-site flex flex-col gap-6 pt-36 pb-16">
        <h1 className="text-h2 font-bold">Logo options</h1>
        <p className="max-w-xl text-lead text-fg-soft">
          Six directions built from the same idea as the 3D: blocks. Each shows the mark, a header lockup, and favicon sizes. Pick a
          number; I&apos;ll refine it and make the final SVG, favicon and social image.
        </p>
      </section>

      <ol className="container-site grid gap-6 pb-32 md:grid-cols-2">
        {options.map((o) => (
          <li key={o.n} className="flex flex-col gap-6 rounded-card border border-line bg-surface p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-fg text-[13px] font-bold text-ground">{o.n}</span>
              <span className="text-copy font-medium">{o.name}</span>
            </div>

            <div className="flex min-h-52 items-center justify-center rounded-[16px] bg-ground">{o.mark(o.wordmark ? 300 : 150)}</div>

            <div className="grid grid-cols-[1fr_auto] items-center gap-4">
              <div className="flex h-16 items-center rounded-full border border-line bg-ground px-5">
                <Lockup o={o} />
              </div>
              <div className="flex items-end gap-3">
                {!o.wordmark && (
                  <>
                    <span className="flex size-16 items-center justify-center rounded-2xl" style={{ background: LILAC }}>
                      {o.mark(40)}
                    </span>
                    <span className="flex size-9 items-center justify-center rounded-lg bg-ground ring-1 ring-line">{o.mark(24)}</span>
                    <span className="flex size-5 items-center justify-center bg-ground ring-1 ring-line">{o.mark(14)}</span>
                  </>
                )}
              </div>
            </div>

            <p className="text-copy text-fg-soft">{o.idea}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
