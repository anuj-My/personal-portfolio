import type { Metadata } from "next";

/* TEMPORARY: 2D logo concepts (shapes, not initials). Delete this route once a logo is picked. */

export const metadata: Metadata = { title: "Logo concepts", robots: { index: false } };

type C = { main: string; accent: string; bg: string };
const DARK: C = { main: "var(--color-paper)", accent: "var(--color-acid)", bg: "var(--color-ground)" };
const FLOOD: C = { main: "var(--color-ink)", accent: "var(--color-ink)", bg: "var(--color-lilac)" };

const pol = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)].map((v) => +v.toFixed(2));
};
/** Ring sector between two angles (degrees, counter-clockwise from +x), as a closed path. */
function sector(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const [x0, y0] = pol(cx, cy, r1, a0), [x1, y1] = pol(cx, cy, r1, a1);
  const [x2, y2] = pol(cx, cy, r0, a1), [x3, y3] = pol(cx, cy, r0, a0);
  return `M${x0},${y0} A${r1},${r1} 0 0 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 0 0 ${x3},${y3} Z`;
}

const marks: Record<string, (c: C) => React.ReactNode> = {
  orbit: (c) => (
    <>
      <g transform="rotate(-22 50 50)" fill="none" strokeLinecap="round">
        <path d="M7,50 A43,14 0 0,1 93,50" stroke={c.main} strokeWidth="5.5" />
      </g>
      <rect x="29" y="29" width="42" height="42" rx="10" fill={c.main} />
      <g transform="rotate(-22 50 50)" fill="none" strokeLinecap="round">
        <path d="M93,50 A43,14 0 0,1 7,50" stroke={c.bg} strokeWidth="11" />
        <path d="M93,50 A43,14 0 0,1 7,50" stroke={c.main} strokeWidth="5.5" />
        <circle cx="76" cy="61.3" r="7.5" fill={c.accent} stroke={c.bg} strokeWidth="3.5" />
      </g>
    </>
  ),
  afterimage: (c) => (
    <>
      <rect x="12" y="12" width="50" height="50" rx="13" fill="none" stroke={c.main} strokeWidth="4" opacity="0.28" />
      <rect x="24" y="24" width="50" height="50" rx="13" fill="none" stroke={c.main} strokeWidth="4" opacity="0.55" />
      <rect x="36" y="36" width="50" height="50" rx="13" fill={c.main} />
      <circle cx="73" cy="49" r="5.5" fill={c.accent === c.main ? c.bg : c.accent} />
    </>
  ),
  keystone: (c) => (
    <>
      <path d={sector(50, 84, 22, 42, 180, 106)} fill={c.main} />
      <path d={sector(50, 84, 22, 42, 74, 0)} fill={c.main} />
      <path d={sector(50, 77, 22, 44, 103, 77)} fill={c.accent} />
    </>
  ),
  portal: (c) => (
    <>
      <path d="M14,88 V46 A36,36 0 0 1 86,46 V88 Z" fill={c.main} />
      <path d="M27,88 V52 A23,23 0 0 1 73,52 V88 Z" fill={c.bg} />
      <path d="M38,88 V58 A12,12 0 0 1 62,58 V88 Z" fill={c.main} opacity="0.55" />
      <rect x="45" y="70" width="10" height="10" rx="2.5" fill={c.accent === c.main ? c.bg : c.accent} />
    </>
  ),
  refraction: (c) => (
    <>
      <rect x="27" y="27" width="46" height="46" rx="9" transform="rotate(45 50 50)" fill={c.main} />
      <path d="M4,30 L32,40 L68,58" fill="none" stroke={c.bg} strokeWidth="5" strokeLinecap="round" />
      <path d="M4,30 L25,37.5" fill="none" stroke={c.main} strokeWidth="5" strokeLinecap="round" />
      <path d="M75,61 L96,84" fill="none" stroke={c.accent} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  steps: (c) => (
    <>
      <rect x="10" y="64" width="46" height="22" rx="7" fill={c.main} />
      <rect x="27" y="40" width="46" height="22" rx="7" fill={c.main} opacity="0.8" />
      <rect x="44" y="16" width="46" height="22" rx="7" fill={c.accent} />
    </>
  ),
  caret: (c) => (
    <>
      <rect x="24" y="10" width="17" height="80" rx="6" fill={c.main} />
      <rect x="50" y="62" width="28" height="28" rx="7" fill={c.accent} />
    </>
  ),
  comet: (c) => (
    <>
      <path d="M58,42 Q34,62 8,92 Q30,58 52,36 Z" fill={c.main} opacity="0.35" />
      <path d="M60,46 Q44,66 26,92 Q40,62 55,40 Z" fill={c.main} opacity="0.6" />
      <path d="M50,38 Q30,52 6,64 Q28,44 47,32 Z" fill={c.main} opacity="0.6" />
      <circle cx="64" cy="34" r="16" fill={c.main} />
      <circle cx="70" cy="28" r="5" fill={c.accent === c.main ? c.bg : c.accent} />
    </>
  ),
  ripple: (c) => (
    <>
      <circle cx="50" cy="50" r="46" fill="none" stroke={c.main} strokeWidth="3.5" opacity="0.3" />
      <circle cx="50" cy="50" r="34" fill="none" stroke={c.main} strokeWidth="4" opacity="0.6" />
      <circle cx="50" cy="50" r="22" fill="none" stroke={c.main} strokeWidth="4.5" />
      <rect x="40" y="40" width="20" height="20" rx="5" fill={c.accent} />
    </>
  ),
  monolith: (c) => (
    <>
      <circle cx="27" cy="26" r="9" fill={c.accent} />
      <rect x="44" y="12" width="24" height="78" rx="5" transform="rotate(12 56 51)" fill={c.main} />
      <rect x="10" y="88" width="80" height="4" rx="2" fill={c.main} opacity="0.4" />
    </>
  ),
  coil: (c) => (
    <>
      <path d="M50,46 H62 V62 H38 V30 H76 V76 H22" fill="none" stroke={c.main} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="50" cy="46" r="6.5" fill={c.accent === c.main ? c.bg : c.accent} stroke={c.accent === c.main ? c.main : "none"} strokeWidth="3" />
    </>
  ),
  rise: (c) => (
    <>
      <path d="M24,62 A26,26 0 0 1 76,62 Z" fill={c.main} />
      <rect x="8" y="66" width="84" height="5" rx="2.5" fill={c.main} />
      <rect x="26" y="77" width="48" height="5" rx="2.5" fill={c.accent} />
      <rect x="38" y="88" width="24" height="5" rx="2.5" fill={c.main} opacity="0.45" />
    </>
  ),
  halves: (c) => (
    <>
      <rect x="18" y="18" width="64" height="64" rx="13" fill="none" stroke={c.main} strokeWidth="5" />
      <path d="M31,18 H78 L18,78 V31 A13,13 0 0 1 31,18 Z" fill={c.main} />
      <circle cx="63" cy="63" r="7" fill={c.accent} />
    </>
  ),};

const concepts: { key: keyof typeof marks; name: string; meaning: string; glass: string; at: string }[] = [
  {
    key: "orbit",
    name: "Orbit",
    meaning: "A solid block (the thing you build) with one acid moon circling it: the detail that keeps going round in your head. 'Websites people remember', drawn.",
    glass: "A glass block with a chrome ring and a glowing acid moon. Reads instantly in 3D.",
    at: "The ring is already the loop of an @: at Contact the block shrinks into the bowl and the ring closes around it.",
  },
  {
    key: "afterimage",
    name: "Afterimage",
    meaning: "A shape with two fading echoes behind it, like the glow you still see after looking away. Memory, motion and depth in one mark.",
    glass: "Three stacked glass plates, each more transparent than the last. Perfect for the glass look.",
    at: "On scroll the echoes fan out into the journey trail, then curl into the @.",
  },
  {
    key: "keystone",
    name: "Keystone",
    meaning: "The wedge at the top of an arch that holds every other stone in place. 'Builds', and the person who makes a project hold together.",
    glass: "Stone-like blocks with the keystone in glowing acid glass, dropping into place.",
    at: "The arch rolls into a ring and the keystone becomes the centre of the @.",
  },
  {
    key: "portal",
    name: "Portal",
    meaning: "A doorway that keeps going deeper, like a tunnel. A website is a door, and this site flies you through one.",
    glass: "Nested glass arches; the camera can literally fly through it on scroll.",
    at: "Weaker: an arch doesn't turn into an @ naturally.",
  },
  {
    key: "refraction",
    name: "Refraction",
    meaning: "A plain line goes into a glass block and comes out bent and coloured. Plain idea in, something memorable out.",
    glass: "Made for glass: a real light beam bending through the 3D block over the rays background.",
    at: "The beam wraps around the block into an @.",
  },
  {
    key: "steps",
    name: "Steps",
    meaning: "Three blocks climbing, the top one in acid. Building step by step, and a career that moves up.",
    glass: "Three glass slabs; fits the Experience section well.",
    at: "Weaker: steps don't turn into an @ naturally, and it reads a little like a chart.",
  },
  {
    key: "caret",
    name: "Caret",
    meaning: "The blinking text cursor with one block set down beside it: someone who is always building. Says 'developer' without brackets.",
    glass: "A tall glass bar that blinks, with an acid block dropping in.",
    at: "The block rolls around the bar to draw the @.",
  },
  {
    key: "comet",
    name: "Comet",
    meaning: "A bright head with a tail of everything it passed. Momentum, a journey, and the thing in the sky everyone stops to look at.",
    glass: "A glowing glass head with a particle tail; it can literally fly the home page journey.",
    at: "Strong: at Contact the tail curls once around the head and becomes the @.",
  },
  {
    key: "ripple",
    name: "Ripple",
    meaning: "One block dropped in, rings spreading out. Something you build that keeps making an impact after it lands.",
    glass: "An acid block inside three glass rings that pulse outward on scroll.",
    at: "Strong: the rings tighten into the @ loop around the block.",
  },
  {
    key: "monolith",
    name: "Monolith",
    meaning: "One tall slab leaning toward a small sun. A single object that changes the landscape, quiet and confident.",
    glass: "A dark glass slab catching the light; very cinematic in 3D.",
    at: "Weaker: the slab has to fold to become an @.",
  },
  {
    key: "coil",
    name: "Coil",
    meaning: "A squared spiral, wound from one point outward: the way a project grows. It is also a square @, hiding in plain sight.",
    glass: "A glass tube wound into a square spiral, light travelling along it.",
    at: "Strongest: it already is an @, so the end of the page just rounds its corners.",
  },
  {
    key: "rise",
    name: "Rise",
    meaning: "A sun coming up over a horizon, with its reflection below. Launch day, and the start of something.",
    glass: "A glass sun rising out of the dark with a glowing horizon line, like the Atmos reference.",
    at: "Weaker: the sun becomes the @ bowl, but the lines have to go.",
  },
  {
    key: "halves",
    name: "Two halves",
    meaning: "One half solid, one half drawn: design and code, the plan and the built thing, in one square.",
    glass: "Half frosted, half clear glass in one block.",
    at: "Weaker: it reads as a square, not a loop.",
  },
];

function Mark({ k, c, size }: { k: keyof typeof marks; c: C; size: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {marks[k](c)}
    </svg>
  );
}

export default function Logo2dPage() {
  return (
    <section className="container-site flex flex-col gap-10 pt-36 pb-24">
      <div className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-h2 font-bold">Logo concepts</h1>
        <p className="text-lead text-fg-soft">
          Thirteen shapes, no initials. Each one is judged on four things: what it means for you, whether it still reads as a 16px favicon, how it looks as glass in
          3D, and whether it can turn into the @ at the end of the home page.
        </p>
      </div>
      <ul className="grid gap-8 lg:grid-cols-2">
        {concepts.map((x, i) => (
          <li key={x.key} className="flex flex-col overflow-hidden rounded-card border border-line bg-surface">
            <div className="grid grid-cols-[minmax(0,1fr)_auto]">
              <div className="flex items-center justify-center py-10">
                <Mark k={x.key} c={{ ...DARK, bg: "var(--color-surface)" }} size={170} />
              </div>
              <div className="flex flex-col items-center justify-center gap-4 bg-lilac px-6">
                <Mark k={x.key} c={FLOOD} size={56} />
                <div className="flex items-end gap-3">
                  <Mark k={x.key} c={FLOOD} size={32} />
                  <Mark k={x.key} c={FLOOD} size={16} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 border-y border-line px-6 py-4">
              <Mark k={x.key} c={{ ...DARK, bg: "var(--color-surface)" }} size={26} />
              <span className="font-display text-[19px] font-bold tracking-[-0.01em]">
                anuj<span className="text-brand">builds</span>
                <span className="text-muted">.dev</span>
              </span>
            </div>
            <div className="flex flex-col gap-3 p-6">
              <h2 className="font-display text-h3 font-semibold tracking-normal">
                {i + 1}. {x.name}
              </h2>
              <p className="text-copy text-fg-soft">{x.meaning}</p>
              <p className="text-small text-muted">
                <span className="text-fg">In glass:</span> {x.glass}
              </p>
              <p className="text-small text-muted">
                <span className="text-fg">Becomes the @:</span> {x.at}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
