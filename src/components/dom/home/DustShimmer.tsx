/**
 * Placeholder while the 3D loads: a faint shimmer of lilac dust in the outline of the bust, exactly
 * where the particle head will form (positions mirror ParticleMorph's stop 0: x 2.6 and y -0.62 units,
 * scaled by fit = vw / 8.5). When the head's points arrive, ParticleMorph sets <html data-scene>,
 * the shimmer fades out (globals.css) and the real dust spirals in over it.
 * Plain HTML and CSS, so it shows at first paint, before any JavaScript.
 */

// deterministic scatter (same on server and client)
function rand(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const r = rand(42);
const DOTS = Array.from({ length: 170 }, (_, i) => {
  // two-thirds in the head, the rest in the shoulders
  const head = i % 3 !== 0;
  const a = r() * Math.PI * 2;
  const d = Math.sqrt(r());
  const x = head ? 50 + Math.cos(a) * d * 21 : 50 + Math.cos(a) * d * 46;
  const y = head ? 34 + Math.sin(a) * d * 25 : 86 + Math.sin(a) * d * 12;
  return { x, y, s: 1.6 + r() * 2.6, delay: -(r() * 3), dur: 2 + r() * 2.5, drift: (r() - 0.5) * 14 };
});

export default function DustShimmer() {
  return (
    <div
      aria-hidden
      className="dust-shimmer pointer-events-none absolute top-[50svh] left-1/2 h-[24svh] aspect-[0.9] -translate-x-1/2 -translate-y-1/2 md:top-[66.4svh] md:left-[80.6vw] md:h-[27vw]"
    >
      {DOTS.map((d, i) => (
        <span
          key={i}
          className="dust-dot absolute rounded-full bg-lilac"
          style={{
            left: `${d.x.toFixed(2)}%`,
            top: `${d.y.toFixed(2)}%`,
            width: d.s.toFixed(1) + "px",
            height: d.s.toFixed(1) + "px",
            animationDelay: `${d.delay.toFixed(2)}s`,
            animationDuration: `${d.dur.toFixed(2)}s`,
            ["--drift" as string]: `${d.drift.toFixed(1)}px`,
          }}
        />
      ))}
    </div>
  );
}
