/**
 * Bakes the particle head: a stylised bust defined as a signed distance field,
 * sampled uniformly on its surface (rejection sampling in a thin shell).
 * Output: public/models/head.bin = Float32 [x, y, z, glow, fade] per point,
 * in random order (so the first N points are an even subsample for mobile).
 * three.js axes: Y up, the face looks toward +Z. Run: node scripts/head-points.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs";

const COUNT = 16000;
const EPS = 0.012;

const len = (x, y, z) => Math.hypot(x, y, z);
function ellipsoid(p, c, r) {
  const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2];
  const k0 = len(x, y, z);
  const k1 = len(x / r[0], y / r[1], z / r[2]);
  return (k0 * (k0 - 1)) / k1;
}
function capsule(p, a, b, r) {
  const pa = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const h = Math.min(1, Math.max(0, (pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2)));
  return len(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - r;
}
function roundCone(p, a, b, r1, r2) {
  // linear radius along the segment: good enough for a nose
  const pa = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const h = Math.min(1, Math.max(0, (pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2)));
  return len(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - (r1 + (r2 - r1) * h);
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const mirror = (p) => [Math.abs(p[0]), p[1], p[2]];

function eyes(p) { return ellipsoid(mirror(p), [0.3, -0.03, 0.69], [0.115, 0.1, 0.1]); }

function sdf(p) {
  const m = mirror(p);
  let d = ellipsoid(p, [0, 0.25, -0.05], [0.78, 0.9, 0.92]); // cranium
  d = smin(d, ellipsoid(p, [0, -0.3, 0.16], [0.6, 0.62, 0.62]), 0.3); // face
  d = smin(d, ellipsoid(p, [0, -0.62, 0.18], [0.48, 0.34, 0.5]), 0.25); // jaw
  d = smin(d, ellipsoid(p, [0, -0.86, 0.46], [0.2, 0.15, 0.16]), 0.18); // chin
  d = smin(d, ellipsoid(m, [0.4, -0.16, 0.44], [0.2, 0.15, 0.2]), 0.18); // cheekbones
  d = smin(d, ellipsoid(p, [0, 0.13, 0.64], [0.48, 0.1, 0.13]), 0.16); // brow
  d = smin(d, roundCone(p, [0, 0.04, 0.78], [0, -0.3, 0.9], 0.055, 0.1), 0.12); // nose
  d = smin(d, ellipsoid(m, [0.08, -0.33, 0.86], [0.06, 0.05, 0.05]), 0.06); // nostrils
  d = smax(d, -ellipsoid(m, [0.3, -0.02, 0.83], [0.17, 0.11, 0.14]), 0.1); // eye sockets
  d = Math.min(d, eyes(p)); // eyeballs
  d = smin(d, ellipsoid(p, [0, -0.55, 0.77], [0.2, 0.075, 0.08]), 0.08); // lips
  d = smax(d, -ellipsoid(p, [0, -0.56, 0.86], [0.21, 0.012, 0.06]), 0.02); // mouth line
  d = smin(d, ellipsoid(m, [0.8, -0.05, 0.0], [0.09, 0.24, 0.15]), 0.08); // ears
  d = smin(d, capsule(p, [0, -0.7, -0.08], [0, -1.6, -0.06], 0.36), 0.25); // neck
  d = smin(d, capsule(p, [-1.25, -1.88, -0.05], [1.25, -1.88, -0.05], 0.36), 0.5); // shoulders
  d = smin(d, ellipsoid(p, [0, -2.35, 0], [1.45, 0.6, 0.5]), 0.4); // chest
  return Math.max(d, -(p[1] + 2.45)); // flat cut under the chest
}

let seed = 987654321;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const out = new Float32Array(COUNT * 5);
let n = 0, tries = 0;
while (n < COUNT) {
  tries++;
  const p = [(rnd() - 0.5) * 3.6, -2.47 + rnd() * 3.7, -1.05 + rnd() * 2.2];
  if (Math.abs(sdf(p)) > EPS) continue;
  // spend the points on the face: thin out the shoulders and chest
  if (p[1] < -0.95 && rnd() > 0.45) continue;
  const glow = eyes(p) < 0.02 ? 1 : 0;
  const fade = Math.min(1, Math.max(0, (p[1] + 2.45) / 0.9)); // dissolve towards the cut
  out.set([p[0], p[1], p[2], glow, fade], n * 5);
  n++;
}
mkdirSync("public/models", { recursive: true });
writeFileSync("public/models/head.bin", Buffer.from(out.buffer));
console.log(`head.bin: ${COUNT} points from ${tries} tries, ${(out.byteLength / 1024).toFixed(0)} KB`);
