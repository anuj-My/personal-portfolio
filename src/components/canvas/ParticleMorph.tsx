"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CAM } from "./Starfield";
import { AT } from "./logo/glyphs";
import { journeyCamera, journeyProgress } from "@/lib/journey";
import { isTouch } from "@/lib/touch";

/**
 * One particle system for the whole home page. Each <section data-shape="n">
 * is a stop; scrolling morphs the particles from shape to shape:
 *   0 hero      — a head and shoulders that turns to look at the visitor
 *                 (points baked by scripts/head-points.mjs into public/models/head.bin)
 *   1 work      — a flowing wave field
 *   2 skills    — an exploded stack of four plates, one per skill row
 *   3 journey   — ring (title) → sprout → prism → arrow, one per stop of the flight
 *   4 lab       — a swarm that follows the cursor; clicking reshapes it
 *   5 contact   — an "@"
 * Between stops every particle bursts out on its own swirl and settles into the next shape.
 */

const STOPS = 6; // hero, projects, skills, journey, lab, contact
const CAM_DIST = 6; // matches Scene camera z

// Per-stop layout (desktop). Mobile centres everything and dims it behind the text.
const POS_X = [2.6, 0, -2.3, 0, 0, 2.1]; // lab: overridden at runtime from the swarm tile; // contact: the @'s right edge meets the content column's right edge
const POS_Y = [-0.62, 0, -0.6, 0, 0, 0]; // hero: under the headline; skills: overridden at runtime from the heading (data-morph-anchor)
const STICKY_TOP = 128; // the Skills heading's lg:top-32
const STACK_H = 1.95; // on-screen height of the stack at scale 1, world units
const OPACITY = [1, 0, 0.8, 0.55, 0.95, 1]; // projects: hidden, the cards carry that section; // journey: overridden per stop below (J_*)
// Journey stops: the title's ring sits behind the centred heading; each chapter's shape sits
// opposite its text (chapters alternate left, right, left)
// phones: hero head, lab swarm and contact @ only (projects, skills and journey are text over a narrow screen)
const MOBILE_OP = [1, 0, 0, 0, 1, 0.9];
const J_X = [0, 2.5, -2.5, 2.5];
const J_Y = [0.3, -0.1, -0.1, -0.15];
const J_OP = [0.4, 0.9, 0.9, 0.9];

// ---------- shape generators (model units) ----------
function rand(seed: number) {
  // deterministic so the shapes look the same every load
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function cloud(n: number, r: () => number) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, th = r() * Math.PI * 2, rad = 1.5 * Math.cbrt(r());
    const q = Math.sqrt(1 - u * u);
    out.set([Math.cos(th) * q * rad, u * rad, Math.sin(th) * q * rad], i * 3);
  }
  return out;
}

// head.bin layout: [x, y, z, glow, fade] per point. Fit it to the hero.
const HEAD_SCALE = 0.64;
const HEAD_Y = 0.42;
const HEAD_YAW = -0.38; // rest pose: turned toward the headline
const HEAD_STRIDE = 5;

function waveField(n: number, r: () => number) {
  const out = new Float32Array(n * 3);
  const cols = Math.ceil(Math.sqrt(n * 2.2));
  const rows = Math.ceil(n / cols);
  const tilt = 0.62;
  for (let i = 0; i < n; i++) {
    const cx = i % cols;
    const cz = Math.floor(i / cols);
    const x = (cx / (cols - 1) - 0.5) * 9 + (r() - 0.5) * 0.02;
    const z = (cz / (rows - 1) - 0.5) * 4.6;
    const y = 0;
    out.set([x, y * Math.cos(tilt) - z * Math.sin(tilt) - 0.4, y * Math.sin(tilt) + z * Math.cos(tilt)], i * 3);
  }
  return out;
}

/**
 * "Skills & stack": four layered plates in an exploded isometric view, one per skill row
 * (frontend on top, then 3D, back end, SEO/tooling): how a site is built, layer by layer.
 * Each plate is a rounded rectangle: a crisp outline, a sparse fill, and a few dots of "content".
 */
function stack(n: number, r: () => number) {
  const out = new Float32Array(n * 3);
  const W = 1.75, Dp = 1.2, R = 0.14, GAP = 0.36, PLATES = 4;
  const perim = 2 * (W - 2 * R) + 2 * (Dp - 2 * R) + 2 * Math.PI * R;
  const v = new THREE.Vector3();
  const rot = new THREE.Euler(0.62, -0.78, 0, "XYZ"); // tilt toward the viewer, turn 45°
  for (let i = 0; i < n; i++) {
    const plate = Math.floor(r() * PLATES);
    const y = (PLATES - 1) / 2 * GAP - plate * GAP;
    const kind = r();
    let x: number, z: number;
    if (kind < 0.6) {
      // outline: walk the rounded-rect perimeter
      let t = r() * perim;
      const hw = W / 2 - R, hd = Dp / 2 - R;
      if ((t -= 2 * hw) < 0) [x, z] = [-hw - t - 2 * hw + 2 * hw, -Dp / 2];
      else if ((t -= Math.PI * R / 2) < 0) { const a = -Math.PI / 2 + (t / R + Math.PI / 2); [x, z] = [hw + Math.cos(a) * R, -hd + Math.sin(a) * R]; }
      else if ((t -= 2 * hd) < 0) [x, z] = [W / 2, hd + t];
      else if ((t -= Math.PI * R / 2) < 0) { const a = (t / R + Math.PI / 2); [x, z] = [hw + Math.cos(a) * R, hd + Math.sin(a) * R]; }
      else if ((t -= 2 * hw) < 0) [x, z] = [-hw - t, Dp / 2];
      else if ((t -= Math.PI * R / 2) < 0) { const a = Math.PI / 2 + (t / R + Math.PI / 2); [x, z] = [-hw + Math.cos(a) * R, hd + Math.sin(a) * R]; }
      else if ((t -= 2 * hd) < 0) [x, z] = [-W / 2, -hd - t];
      else { const a = Math.PI + Math.min(1, (t + Math.PI * R / 2) / (Math.PI * R / 2)) * (Math.PI / 2); [x, z] = [-hw + Math.cos(a) * R, -hd + Math.sin(a) * R]; }
    } else if (kind < 0.85) {
      // sparse fill
      x = (r() - 0.5) * (W - 0.1);
      z = (r() - 0.5) * (Dp - 0.1);
    } else {
      // "content": a couple of short bars on each plate, like lines of a layout
      const row = Math.floor(r() * 3);
      x = -W / 2 + 0.25 + r() * (row === 0 ? 0.9 : 0.6 + row * 0.25);
      z = -Dp / 2 + 0.3 + row * 0.25 + (r() - 0.5) * 0.04;
    }
    v.set(x, y + (r() - 0.5) * 0.012, z).applyEuler(rot);
    out.set([v.x, v.y, v.z], i * 3);
  }
  return out;
}

// ---------- the Journey: one shape per stop, built as you fly through ----------
const gauss = (r: () => number) => (r() + r() + r() - 1.5) / 1.5;

/** Lab: a loose ball of dust, dense at the core (it swirls and follows the cursor in the shader). */
function swarmBall(n: number, r: () => number) {
  const out = new Float32Array(n * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.set(gauss(r), gauss(r), gauss(r)).normalize().multiplyScalar(1.2 * Math.pow(r(), 0.6));
    out.set([v.x, v.y, v.z], i * 3);
  }
  return out;
}

/** Title: a ring of dust around the heading (tilted and spun in the shader). */
function ring(n: number, r: () => number) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const R = 2.05 + gauss(r) * 0.1;
    out.set([Math.cos(a) * R, gauss(r) * 0.06, Math.sin(a) * R], i * 3);
  }
  return out;
}

/** The Web Plant: a sprout, a curved stem with two leaves over a line of soil. */
function sprout(n: number, r: () => number) {
  const out = new Float32Array(n * 3);
  const leaf = (t: number, side: number): [number, number] => {
    // a lens-shaped leaf from the stem top, angled up and out
    const u = r();
    const w = Math.sin(Math.PI * u) * 0.32 * (r() < 0.55 ? 1 : r());
    const v = (r() < 0.5 ? -1 : 1) * w;
    const ang = side > 0 ? 0.55 : Math.PI - 0.55;
    const len = side > 0 ? 1.15 : 0.95;
    const lx = u * len, ly = v;
    return [Math.cos(ang) * lx - Math.sin(ang) * ly * side, t + Math.sin(ang) * lx + Math.cos(ang) * ly * side];
  };
  for (let i = 0; i < n; i++) {
    const k = r();
    let x: number, y: number;
    if (k < 0.3) {
      const t = r(); // stem from the soil up, leaning slightly
      y = -1.1 + t * 1.75;
      x = Math.sin(t * 2.2) * 0.12 + gauss(r) * 0.02;
    } else if (k < 0.62) [x, y] = leaf(0.55, 1);
    else if (k < 0.9) [x, y] = leaf(0.25, -1);
    else {
      x = (r() - 0.5) * 2.2; // soil
      y = -1.1 + gauss(r) * 0.03;
    }
    out.set([x, y, gauss(r) * 0.08], i * 3);
  }
  return out;
}

/** Tech Prizm: a triangular prism, mostly its edges, a little of its faces. */
function prism(n: number, r: () => number) {
  const out = new Float32Array(n * 3);
  const T: [number, number][] = [
    [0, 1.15],
    [-1.05, -0.7],
    [1.05, -0.7],
  ];
  const Z = 0.75;
  for (let i = 0; i < n; i++) {
    const k = r();
    let x: number, y: number, z: number;
    if (k < 0.7) {
      // the 9 edges: 3 front, 3 back, 3 joining
      const e = Math.floor(r() * 9);
      const t = r();
      if (e < 6) {
        const [a, b] = [T[e % 3], T[(e + 1) % 3]];
        x = a[0] + (b[0] - a[0]) * t;
        y = a[1] + (b[1] - a[1]) * t;
        z = e < 3 ? Z : -Z;
      } else {
        [x, y] = T[e - 6];
        z = -Z + 2 * Z * t;
      }
    } else {
      // faces: random point in the front/back triangle, or on a side wall
      if (r() < 0.5) {
        let u = r(), v = r();
        if (u + v > 1) [u, v] = [1 - u, 1 - v];
        x = T[0][0] + (T[1][0] - T[0][0]) * u + (T[2][0] - T[0][0]) * v;
        y = T[0][1] + (T[1][1] - T[0][1]) * u + (T[2][1] - T[0][1]) * v;
        z = r() < 0.5 ? Z : -Z;
      } else {
        const e = Math.floor(r() * 3);
        const t = r();
        const [a, b] = [T[e], T[(e + 1) % 3]];
        x = a[0] + (b[0] - a[0]) * t;
        y = a[1] + (b[1] - a[1]) * t;
        z = -Z + 2 * Z * r();
      }
    }
    out.set([x + gauss(r) * 0.015, y + gauss(r) * 0.015, z], i * 3);
  }
  return out;
}

/** Next: an arrow pointing on, out of the section. */
function arrow(n: number, r: () => number) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x: number, y: number;
    if (r() < 0.55) {
      x = -1.4 + r() * 1.7; // shaft
      y = (r() - 0.5) * 0.36;
    } else {
      // head: the triangle (0.3, 0.85), (0.3, -0.85), tip (1.4, 0)
      let u = r(), v = r();
      if (u + v > 1) [u, v] = [1 - u, 1 - v];
      x = 0.3 + 1.1 * v;
      y = 0.85 - 1.7 * u - 0.85 * v;
    }
    out.set([x + gauss(r) * 0.01, y + gauss(r) * 0.01, gauss(r) * 0.12], i * 3);
  }
  return out;
}

/** The Contact "@": the real Clash Display outline (the site's heading font), fitted with margin. */
function glyph(n: number, r: () => number) {
  const S = 320;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const [x0, y0, x1, y1] = AT.bounds;
  const k = (S * 0.88) / Math.max(x1 - x0, y1 - y0);
  // font units are y-up: flip, and centre the glyph's box in the canvas
  g.setTransform(k, 0, 0, -k, S / 2 - ((x0 + x1) / 2) * k, S / 2 + ((y0 + y1) / 2) * k);
  g.fillStyle = "#fff";
  g.fill(new Path2D(AT.d));
  const data = g.getImageData(0, 0, S, S).data;
  const pts: number[] = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (data[(y * S + x) * 4 + 3] > 128) pts.push(x, y);
  const out = new Float32Array(n * 3);
  const count = pts.length / 2;
  const SIZE = 2.9; // world units across, before the responsive fit
  for (let i = 0; i < n; i++) {
    const j = Math.floor(r() * count) * 2;
    out.set([(pts[j] / S - 0.5 + (r() - 0.5) / S) * SIZE, -(pts[j + 1] / S - 0.5 + (r() - 0.5) / S) * SIZE, (r() - 0.5) * 0.1], i * 3);
  }
  return out;
}

// ---------- shaders ----------
const vertex = /* glsl */ `
  attribute vec3 aP0; attribute vec3 aP1; attribute vec3 aP2; attribute vec3 aP3; attribute vec3 aP4; attribute vec3 aP5;
  attribute float aRand; attribute vec3 aCloud; attribute vec2 aHead;
  attribute vec3 aJ1; attribute vec3 aJ2; attribute vec3 aJ3;
  uniform float uJ; // the Journey camera: 0 title, 1..3 chapters
  uniform float uPickA, uPickB, uPickT; uniform vec2 uSwarm; // the Lab: shape picked by clicking, and the cursor it follows
  uniform float uIntro; uniform float uYaw; uniform float uPitch;
  uniform float uT; uniform float uTime; uniform float uSize; uniform float uDpr; uniform float uScatter;
  uniform vec2 uPointer; uniform vec2 uHalf;
  varying float vAlpha; varying float vGlow;

  vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }
  vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); }
  vec3 pickShape(float k, vec3 ball) {
    if (k < 0.5) return ball;
    if (k < 1.5) return rotX(rotY(aJ2, uTime * 0.35), 0.25) * 0.9;
    if (k < 2.5) return rotY(aJ1, sin(uTime * 0.4) * 0.35) * 0.9;
    if (k < 3.5) return rotY(aP2, sin(uTime * 0.3) * 0.3) * 0.95;
    return rotY(aP5, sin(uTime * 0.5) * 0.1) * 0.75;
  }
  float jW(float k) { return smoothstep(0.0, 1.0, clamp((uJ - (k - 1.0)) * 1.3 - aRand * 0.3, 0.0, 1.0)); }
  float stepW(float k) { return smoothstep(0.0, 1.0, clamp((uT - (k - 1.0)) * 1.3 - aRand * 0.3, 0.0, 1.0)); }

  void main() {
    // loading intro: while the head's points load, faint dust drifts wide and deep around the hero;
    // then each grain, on its own clock, spirals in and settles into the bust (uIntro runs 0 -> 1 once)
    float ia = smoothstep(0.0, 1.0, clamp(uIntro * 1.6 - aRand * 0.6, 0.0, 1.0));
    vec3 far = aCloud * (2.6 + aRand * 2.2) + vec3(0.0, 0.0, -1.5);
    far = rotY(far, uTime * 0.05 + (1.0 - ia) * 2.2);
    vec3 h = mix(far, aP0, ia);
    vec3 pivot = vec3(0.0, -0.1, 0.0);
    vec3 turned = rotX(rotY(h - pivot, uYaw), uPitch) + pivot;
    vec3 p0 = mix(h, turned, smoothstep(-0.7, -0.2, h.y) * ia);
    vec3 p1 = aP1 + vec3(0.0, sin(aP1.x * 1.25 + uTime * 0.9) * 0.16 + cos(aP1.z * 1.6 + uTime * 0.7) * 0.1, 0.0);
    vec3 p2 = rotY(aP2, sin(uTime * 0.3) * 0.22); // the stack keeps its isometric view, just breathing
    // the Journey: ring (title) → sprout → prism → arrow, rebuilt at each stop as the camera flies on
    vec3 j0 = rotX(rotY(aP3, uTime * 0.25), 1.2);
    vec3 j1 = rotY(aJ1, sin(uTime * 0.4) * 0.35);
    vec3 j2 = rotX(rotY(aJ2, uTime * 0.35), 0.25);
    vec3 j3 = aJ3 + vec3(sin(uTime * 1.2) * 0.12, 0.0, 0.0);
    vec3 p3 = j0;
    p3 = mix(p3, j1, jW(1.0));
    p3 = mix(p3, j2, jW(2.0));
    p3 = mix(p3, j3, jW(3.0));
    // the Lab: the swarm (or the shape a click picked), trailing the cursor, each point with its own lag
    vec3 ball = rotY(aP4, uTime * (0.25 + aRand * 0.6)) * (1.0 + 0.05 * sin(uTime * 1.3 + aRand * 6.28));
    vec3 pa = pickShape(uPickA, ball);
    vec3 pb = pickShape(uPickB, ball);
    float pt = smoothstep(0.0, 1.0, clamp(uPickT * 1.3 - aRand * 0.3, 0.0, 1.0));
    vec3 p4 = mix(pa, pb, pt) + vec3(uSwarm * mix(0.55, 1.0, aRand), 0.0);
    vec3 p5 = rotY(aP5, sin(uTime * 0.5) * 0.1); // the @ stays face-on so its shape reads

    vec3 p = p0;
    p = mix(p, p1, stepW(1.0));
    p = mix(p, p2, stepW(2.0));
    p = mix(p, p3, stepW(3.0));
    p = mix(p, p4, stepW(4.0));
    p = mix(p, p5, stepW(5.0));

    // mid-morph burst: each particle swirls out on its own path, then settles
    // (between Journey stops too: the dust bursts, then settles into the next shape)
    float mid = max(sin(clamp(fract(uT), 0.0, 1.0) * 3.14159), sin(clamp(fract(uJ), 0.0, 1.0) * 3.14159) * stepW(3.0) * (1.0 - stepW(4.0)) * step(uJ, 2.999));
    mid = max(mid, sin(clamp(uPickT, 0.0, 1.0) * 3.14159) * 0.6 * stepW(4.0) * (1.0 - stepW(5.0)));
    vec3 swirl = vec3(sin(aRand * 43.1 + uTime * 0.7), cos(aRand * 17.3 + uTime * 0.6), sin(aRand * 29.7 + uTime * 0.5));
    p += swirl * mid * uScatter * (0.35 + aRand);
    // always-on shimmer
    p += swirl * 0.015;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);

    // pointer repulsion in view space
    vec2 m = uPointer * uHalf * (-mv.z / ${CAM_DIST.toFixed(1)});
    vec2 d = mv.xy - m;
    float dist = length(d);
    mv.xy += normalize(d + 1e-5) * smoothstep(0.85, 0.0, dist) * 0.38;

    gl_Position = projectionMatrix * mv;
    float onHead = (1.0 - stepW(1.0)) * ia;
    vGlow = aHead.x * onHead * smoothstep(0.8, 1.0, uIntro); // the eyes light up last
    // depth shading: the near side of the face is bright, the back falls into shadow (gives the nose and jaw relief)
    float relief = 0.2 + 0.8 * smoothstep(-0.55, 0.65, p0.z);
    gl_PointSize = uSize * uDpr * (0.5 + aRand * 0.95) * (1.0 + vGlow * 0.25) / -mv.z;
    vAlpha = (0.45 + 0.55 * fract(aRand * 7.0)) * mix(1.0, aHead.y * relief, onHead);
    vAlpha *= mix(1.0, 0.18 + 0.82 * ia, 1.0 - stepW(1.0)); // the drifting dust is faint until it lands
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor; uniform float uOpacity;
  varying float vAlpha; varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.08, d);
    // the eyes catch the light
    vec3 c = mix(uColor, vec3(1.0), vGlow * 0.55);
    gl_FragColor = vec4(c, min(1.0, a * (vAlpha + vGlow) * uOpacity));
  }
`;

export default function ParticleMorph() {
  const group = useRef<THREE.Group>(null);
  const points = useRef<THREE.Points>(null);
  const sections = useRef<HTMLElement[]>([]);
  const t = useRef(0);
  const footer = useRef<HTMLElement | null>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const journeyEl = useRef<HTMLElement | null>(null);
  const touch = useRef(isTouch());
  const swarmEl = useRef<HTMLElement | null>(null);
  const atEl = useRef<HTMLElement | null>(null);
  const pick = useRef({ a: 0, b: 0, t: 1 });
  const headReady = useRef(false);


  const { geometry, material } = useMemo(() => {
    const mobile = typeof window !== "undefined" && window.innerWidth < 768;
    const n = mobile ? 7000 : 14000;
    const r = rand(1234567);
    const geo = new THREE.BufferGeometry();
    const start = cloud(n, r);
    // only the hero shape is built now; the others are built a few at a time once the page is idle
    // (see the effect below), so the first load has no long freeze. Until then they hold the cloud.
    const shapes = Array.from({ length: STOPS }, () => start);
    const journey = [start, start, start];
    geo.setAttribute("aCloud", new THREE.BufferAttribute(start, 3));
    const head = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) head[i * 2 + 1] = 1;
    geo.setAttribute("aHead", new THREE.BufferAttribute(head, 2));
    geo.setAttribute("position", new THREE.BufferAttribute(shapes[0].slice(), 3));
    shapes.forEach((s, i) => geo.setAttribute(`aP${i}`, new THREE.BufferAttribute(i === 0 ? s.slice() : s, 3)));
    journey.forEach((s, i) => geo.setAttribute(`aJ${i + 1}`, new THREE.BufferAttribute(s, 3)));
    const rnd = new Float32Array(n);
    for (let i = 0; i < n; i++) rnd[i] = r();
    geo.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20); // shader moves points; never cull

    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uT: { value: 0 },
        uJ: { value: 0 },
        uPickA: { value: 0 },
        uPickB: { value: 0 },
        uPickT: { value: 1 },
        uSwarm: { value: new THREE.Vector2() },
        uIntro: { value: 0 },
        uYaw: { value: 0 },
        uPitch: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: mobile ? 17 : 21 }, // fine dust, not blobs
        uDpr: { value: Math.min(typeof window !== "undefined" ? window.devicePixelRatio : 1, 2) },
        uScatter: { value: reduce ? 0 : 0.55 }, // the burst between shapes stays near the object instead of flooding the page
        uPointer: { value: new THREE.Vector2(9, 9) },
        uHalf: { value: new THREE.Vector2(1, 1) },
        uColor: { value: new THREE.Color("#c4a8ff") },
        uOpacity: { value: 1 },
      },
    });
    mat.userData.reduce = reduce;
    return { geometry: geo, material: mat };
  }, []);

  // Colours per stop: lilac, faint paper stars at Experience, ink @ on the acid Contact flood.
  const colours = useMemo(() => ["#c4a8ff", "#c4a8ff", "#c4a8ff", "#c4a8ff", "#c4a8ff", "#0e0e0d"].map((c) => new THREE.Color(c)), []);

  useFrame((state, delta) => {
    const g = group.current;
    const mat = points.current?.material as THREE.ShaderMaterial | undefined;
    if (!g || !mat) return;
    const u = mat.uniforms;
    if (!mat.userData.reduce) u.uTime.value += delta;

    // --- scroll → stop index (t = i when section i is centred in the viewport)
    if (sections.current.length === 0) {
      sections.current = Array.from(document.querySelectorAll<HTMLElement>("[data-shape]")).sort(
        (a, b) => Number(a.dataset.shape) - Number(b.dataset.shape),
      );
    }
    const H = state.size.height;
    // each shape forms as its own section comes in: from that section's top at 95% of the screen
    // to 30%. So a shape holds for as long as its section is the one on screen, and starts turning
    // into the next one the moment the next section appears (tall pinned sections included)
    let target = 0;
    for (let k = 1; k < sections.current.length; k++) {
      const top = sections.current[k].getBoundingClientRect().top;
      target += THREE.MathUtils.clamp((H * 0.95 - top) / (H * 0.65), 0, 1);
    }
    t.current = THREE.MathUtils.damp(t.current, THREE.MathUtils.clamp(target, 0, STOPS - 1), 3.2, delta);
    const held = t.current;
    u.uT.value = held;

    // --- interpolate layout + colour between stops
    const i = Math.min(Math.floor(held), STOPS - 2);
    const f = THREE.MathUtils.smoothstep(held - i, 0, 1);
    const mobile = state.size.width < 768;
    // viewport of the plane the morph lives on (the camera may be flying, so not state.viewport)
    const vh = 2 * CAM * Math.tan(THREE.MathUtils.degToRad(17.5));
    const vw = vh * (state.size.width / state.size.height);
    const fit = Math.min(1, vw / 8.5); // shrink on narrow screens

    // Skills: the stack sits in the free space under the sticky "Skills & stack" heading,
    // centred on its column and shrunk to fit, so it never overlaps the text on any screen size
    const posX = POS_X.slice();
    const posY = POS_Y.slice();
    const scl = [1, 1, 1, 1, 1, 1];
    if (!anchor.current) anchor.current = document.querySelector<HTMLElement>("[data-morph-anchor]");
    if (anchor.current && !mobile) {
      const W = state.size.width;
      const r = anchor.current.getBoundingClientRect();
      const bottomPx = STICKY_TOP + anchor.current.offsetHeight; // where it rests while sticky
      const top = vh / 2 - (bottomPx / H) * vh - 0.16;
      const floor = -vh / 2 + 0.04;
      scl[2] = THREE.MathUtils.clamp((top - floor) / (STACK_H * fit), 0.5, 1.3); // as big as the free space allows
      posY[2] = (top + floor) / 2;
      posX[2] = ((r.left + r.width / 2) / W - 0.5) * vw / fit;
    }
    // Journey: follow the flight (same progress and easing as the DOM layers)
    if (!journeyEl.current) journeyEl.current = document.querySelector<HTMLElement>("[data-journey]");
    const jc = journeyEl.current ? journeyCamera(journeyProgress(journeyEl.current, H)) : 0;
    u.uJ.value = jc;
    const jk = Math.min(Math.floor(jc), 2);
    const jf = THREE.MathUtils.smoothstep(jc - jk, 0, 1);
    posX[3] = THREE.MathUtils.lerp(J_X[jk], J_X[jk + 1], jf);
    posY[3] = THREE.MathUtils.lerp(J_Y[jk], J_Y[jk + 1], jf);
    const opJ = THREE.MathUtils.lerp(J_OP[jk], J_OP[jk + 1], jf) * (1 - 0.6 * Math.sin(Math.PI * jf));
    const opStops = OPACITY.slice();
    opStops[3] = opJ;
    // Lab: centre on the swarm tile and fit its height; follow the cursor while it's over the tile
    if (!swarmEl.current) swarmEl.current = document.querySelector<HTMLElement>("[data-swarm]");
    const tileEl = swarmEl.current;
    let follow = new THREE.Vector2();
    if (tileEl) {
      const W = state.size.width;
      const r = tileEl.getBoundingClientRect();
      posX[4] = ((r.left + r.width / 2) / W - 0.5) * vw / fit;
      posY[4] = -((r.top + r.height * (mobile ? 0.33 : 0.4)) / H - 0.5) * vh; // in the empty upper part, above the tile's text
      scl[4] = THREE.MathUtils.clamp(((r.height / H) * vh * (mobile ? 0.36 : 0.5)) / (2.4 * fit * (mobile ? 0.8 : 1)), 0.4, 1.5);
      const cx = ((state.pointer.x + 1) / 2) * W;
      const cy = ((1 - state.pointer.y) / 2) * H;
      if (cx > r.left && cx < r.right && cy > r.top && cy < r.bottom) {
        const s = Math.max(g.scale.x, 1e-3);
        follow = new THREE.Vector2(((state.pointer.x * vw) / 2 - g.position.x) / s, ((state.pointer.y * vh) / 2 - g.position.y) / s);
        if (follow.length() > 1.4) follow.setLength(1.4);
      }
      // a click on the tile picks the next shape
      const want = Number(tileEl.dataset.pick ?? 0);
      const pk = pick.current;
      if (want !== pk.b) {
        pk.a = pk.b;
        pk.b = want;
        pk.t = 0;
      }
      pk.t = Math.min(1, pk.t + delta * 0.9);
      u.uPickA.value = pk.a;
      u.uPickB.value = pk.b;
      u.uPickT.value = pk.t;
    }
    const sw = u.uSwarm.value as THREE.Vector2;
    sw.x = THREE.MathUtils.damp(sw.x, follow.x, 3, delta);
    sw.y = THREE.MathUtils.damp(sw.y, follow.y, 3, delta);
    // phones: everything centred except the swarm, which still sits in its tile
    if (mobile) {
      scl[0] = 2.4; // the hero head fills the gap between headline and intro on phones
      // the @ sits in its own box inside Contact, so it scrolls with the section instead of hanging on screen
      if (!atEl.current) atEl.current = document.querySelector<HTMLElement>("[data-at]");
      if (atEl.current) {
        const r = atEl.current.getBoundingClientRect();
        posX[5] = (((r.left + r.width / 2) / state.size.width - 0.5) * vw) / fit;
        posY[5] = -((r.top + r.height / 2) / H - 0.5) * vh;
        scl[5] = ((r.height / H) * vh) / (2.9 * fit * 0.8);
      }
    }
    // phones: the head sits in the hero's gap, the swarm in its tile, the @ in its box in Contact
    const PX = mobile ? posX.map((v, k) => (k === 4 || k === 5 ? v : 0)) : posX;
    const PY = mobile ? posY.map((v, k) => (k === 4 || k === 5 ? v : 0)) : posY;
    const x = THREE.MathUtils.lerp(PX[i], PX[i + 1], f);
    const y = THREE.MathUtils.lerp(PY[i], PY[i + 1], f);
    const sc = THREE.MathUtils.lerp(scl[i], scl[i + 1], f);
    // phones dim the shapes that sit behind text; the swarm has its own tile, so it stays bright
    // phones only show the object where it has room of its own; never behind paragraphs
    const dim = (k: number) => (mobile ? MOBILE_OP[k] : 1);
    let op = THREE.MathUtils.lerp(opStops[i] * dim(i), opStops[i + 1] * dim(i + 1), f);
    // phones: the head bows out as the hero scrolls away, rather than sitting behind the Statement
    if (mobile && i === 0 && sections.current[0]) {
      const hb = sections.current[0].getBoundingClientRect().bottom;
      op *= THREE.MathUtils.smoothstep(hb, H * 0.25, H * 0.7);
    }
    (u.uColor.value as THREE.Color).lerpColors(colours[i], colours[i + 1], f);
    // dim while travelling between stops, so the swirl never fights the text it passes behind
    // ...and fade out as the footer slides up, so the @ never peeks above it
    if (!footer.current) footer.current = document.querySelector("footer");
    const ft = footer.current ? footer.current.getBoundingClientRect().top : H * 2;
    const beforeFooter = THREE.MathUtils.smoothstep(ft, H * 0.55, H * 0.95);
    u.uOpacity.value = op * (1 - 0.7 * Math.sin(Math.PI * f)) * beforeFooter;

    g.position.z = state.camera.position.z - CAM; // ride along with the depth flight
    g.position.x = THREE.MathUtils.damp(g.position.x, x * fit, 4, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, y, 4, delta);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, fit * sc * (mobile ? 0.8 : 1), 4, delta));

    // gentle pointer tilt of the whole system
    const px = state.pointer.x;
    const py = state.pointer.y;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, px * 0.18, 3, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -py * 0.12, 3, delta);

    // the head gathers, then looks at the pointer (and glances down as you scroll away)
    // the gather takes about 2.6 s, once; with reduced motion the head is simply there
    if (headReady.current) u.uIntro.value = mat.userData.reduce ? 1 : Math.min(1, u.uIntro.value + Math.min(delta, 0.05) / 2.6);
    const idle = mat.userData.reduce ? 0 : Math.sin(u.uTime.value * 0.35) * 0.1;
    u.uYaw.value = THREE.MathUtils.damp(u.uYaw.value, HEAD_YAW + px * 0.5 + idle, 3, delta);
    u.uPitch.value = THREE.MathUtils.damp(u.uPitch.value, -py * 0.3 + Math.min(t.current, 1) * 0.35, 3, delta);

    if (touch.current) u.uPointer.value.set(9, 9);
    else u.uPointer.value.set(px, py);
    u.uHalf.value.set(vw / 2, vh / 2);
  });

  // build the remaining shapes in idle time, one per slot, and swap them in
  useEffect(() => {
    const n = points.current?.geometry.getAttribute("aP0").count ?? 0;
    if (!n) return;
    const r = rand(7654321);
    const jobs: [string, () => Float32Array][] = [
      ["aP1", () => waveField(n, r)],
      ["aP2", () => stack(n, r)],
      ["aP3", () => ring(n, r)],
      ["aJ1", () => sprout(n, r)],
      ["aJ2", () => prism(n, r)],
      ["aJ3", () => arrow(n, r)],
      ["aP4", () => swarmBall(n, r)],
      ["aP5", () => glyph(n, r)],
    ];
    let id = 0;
    const idle = (cb: () => void) =>
      "requestIdleCallback" in window ? window.requestIdleCallback(cb, { timeout: 2000 }) : (globalThis.setTimeout(cb, 50) as unknown as number);
    const cancel = (h: number) => ("cancelIdleCallback" in window ? window.cancelIdleCallback(h) : globalThis.clearTimeout(h));
    const next = () => {
      const job = jobs.shift();
      const geo = points.current?.geometry;
      if (!job || !geo) return;
      geo.setAttribute(job[0], new THREE.BufferAttribute(job[1](), 3));
      id = idle(next);
    };
    id = idle(next);
    return () => cancel(id);
  }, []);

  // load the baked head points into shape 0
  useEffect(() => {
    let cancelled = false;
    fetch("/models/head.bin")
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        const geo = points.current?.geometry;
        if (cancelled || !geo) return;
        const src = new Float32Array(buf);
        const total = src.length / HEAD_STRIDE;
        const p0 = geo.getAttribute("aP0") as THREE.BufferAttribute;
        const meta = geo.getAttribute("aHead") as THREE.BufferAttribute;
        for (let i = 0; i < p0.count; i++) {
          const k = (i % total) * HEAD_STRIDE;
          p0.setXYZ(i, src[k] * HEAD_SCALE, src[k + 1] * HEAD_SCALE + HEAD_Y, src[k + 2] * HEAD_SCALE);
          meta.setXY(i, src[k + 3], src[k + 4]);
        }
        p0.needsUpdate = true;
        meta.needsUpdate = true;
        headReady.current = true;
        document.documentElement.dataset.scene = "ready"; // the HTML dust placeholder fades out (DustShimmer)
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      delete document.documentElement.dataset.scene; // back on the home page later, the shimmer shows again while loading
    };
  }, []);

  return (
    <group ref={group}>
      <points ref={points} geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
