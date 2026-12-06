"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { JOURNEY_PUSH, journeyProgress } from "@/lib/journey";

/**
 * Depth flight: scrolling moves the camera forward through a real 3D starfield.
 * Each <section data-shape="n"> is a station D units further down -Z; the camera holds
 * while a section is read and flies between sections. Anything that should stay framed
 * (the particle morph) follows the camera: z = camera.z - CAM.
 */

export const D = 14;
export const CAM = 6;
const STOPS = 6; // hero, projects, skills, journey, lab, contact

const col = (hex: string) => new THREE.Color(hex);
const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};
function rand(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
function station(t: number) {
  const k = Math.min(Math.floor(t), STOPS - 1);
  return k + smooth((t - k - 0.2) / 0.6);
}

// ---------- shaders ----------
const STAR_VERT = /* glsl */ `
uniform float uPx, uTime, uStretch;
attribute vec2 aS; // size, phase
varying float vA;
varying float vTint;
varying vec2 vDir;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float d = -mv.z;
  gl_Position = projectionMatrix * mv;
  // while the camera flies, each star stretches along its line out from the centre of the screen
  vec2 ndc = gl_Position.xy / max(gl_Position.w, 0.001);
  vDir = normalize(ndc + vec2(1e-4));
  // purple stars (aS.y < 0.42, see the fragment) are a touch bigger so the colour reads
  float purple = 1.0 + 0.9 * step(aS.y, 0.42);
  float base = min(uPx * 0.011 * (0.45 + aS.x) * purple / max(d, 0.1), 7.0 * uPx / 1200.0);
  gl_PointSize = base * (1.0 + uStretch * smoothstep(0.05, 0.6, length(ndc)));
  float tw = 0.6 + 0.4 * sin(uTime * (0.7 + aS.y * 3.0) + aS.y * 50.0);
  vA = tw * smoothstep(70.0, 35.0, d) * smoothstep(0.3, 2.0, d);
  vTint = aS.y;
}
`;
const STAR_FRAG = /* glsl */ `
uniform vec3 cPaper, cLilac, cPurple;
uniform float uStretch;
varying float vA;
varying float vTint;
varying vec2 vDir;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  c.y = -c.y;
  float along = dot(c, vDir);
  float across = dot(c, vec2(-vDir.y, vDir.x)) * (1.0 + uStretch);
  float d = along * along + across * across;
  if (d > 1.0) discard;
  // about 40% purple in two shades (soft lilac, vivid violet), the rest paper white
  vec3 colr = vTint < 0.22 ? cLilac : (vTint < 0.42 ? cPurple : cPaper);
  float boost = vTint < 0.42 ? 1.6 : 1.0;
  gl_FragColor = vec4(colr, min(1.0, vA * boost) * (1.0 - d) * (1.0 - d));
  #include <colorspace_fragment>
}
`;

function buildStars(count: number) {
  const r = rand(77);
  const pos = new Float32Array(count * 3);
  const aS = new Float32Array(count * 2);
  const zNear = 10, zFar = -(D * (STOPS - 1) + 40 + JOURNEY_PUSH);
  for (let i = 0; i < count; i++) {
    // keep a soft hole on the camera axis so stars pass beside the view, not through the text
    const a = r() * Math.PI * 2, rad = 1.6 + Math.pow(r(), 0.8) * 13;
    pos.set([Math.cos(a) * rad * 1.5, Math.sin(a) * rad, zNear + (zFar - zNear) * r()], i * 3);
    aS.set([Math.pow(r(), 3), r()], i * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aS", new THREE.BufferAttribute(aS, 2));
  const m = new THREE.ShaderMaterial({
    vertexShader: STAR_VERT,
    fragmentShader: STAR_FRAG,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uPx: { value: 1000 }, uTime: { value: 0 }, uStretch: { value: 0 }, cPaper: { value: col("#eceae4") }, cLilac: { value: col("#c4a8ff") }, cPurple: { value: col("#9a6bff") } },
  });
  return { g, m };
}

export default function Starfield() {
  const camera = useThree((s) => s.camera);
  const [mobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  const stars = useMemo(() => buildStars(mobile ? 1800 : 4000), [mobile]);
  const ref = useRef<THREE.Points>(null);
  const motion = useRef({ z: CAM, vel: 0 });
  const sections = useRef<HTMLElement[]>([]);
  const st = useRef({ t: 0, time: 0, jp: 0 });
  const journey = useRef<HTMLElement | null>(null);

  useFrame((state, delta) => {
    const p = ref.current;
    if (!p) return;
    const dt = Math.min(delta, 0.05);
    const s = st.current;
    s.time += dt;
    const H = state.size.height;
    if (sections.current.length === 0) {
      sections.current = Array.from(document.querySelectorAll<HTMLElement>("[data-shape]")).sort(
        (a, b) => Number(a.dataset.shape) - Number(b.dataset.shape),
      );
    }
    const centres = sections.current.map((el) => {
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2 - H / 2;
    });
    let target = 0;
    if (centres.length) {
      const j = centres.findIndex((c) => c > 0);
      if (j === -1) target = centres.length - 1;
      else if (j > 0) target = j - 1 + -centres[j - 1] / (centres[j] - centres[j - 1]);
    }
    s.t = THREE.MathUtils.damp(s.t, THREE.MathUtils.clamp(target, 0, STOPS - 1), 3, dt);
    // the Journey section pins the page and pushes the camera forward instead
    if (!journey.current) journey.current = document.querySelector<HTMLElement>("[data-journey]");
    const jp = journey.current ? journeyProgress(journey.current, H) : 0;
    s.jp = THREE.MathUtils.damp(s.jp, jp, 4, dt);
    const z = CAM - station(s.t) * D - s.jp * JOURNEY_PUSH;
    state.camera.position.set(0, 0, z);
    const mo = motion.current;
    mo.vel = THREE.MathUtils.damp(mo.vel, Math.abs(z - mo.z) / Math.max(dt, 1e-3), 6, dt);
    mo.z = z;
    const px = (H * state.viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(17.5)));
    const u = (p.material as THREE.ShaderMaterial).uniforms;
    u.uPx.value = px;
    u.uTime.value = s.time;
    u.uStretch.value = Math.min(mo.vel * 0.12, 7);
  });

  useEffect(
    () => () => {
      camera.position.set(0, 0, CAM); // other pages expect the default camera
      stars.g.dispose();
      stars.m.dispose();
    },
    [camera, stars],
  );

  return (
    <>
      <points ref={ref} geometry={stars.g} material={stars.m} frustumCulled={false} />
    </>
  );
}
