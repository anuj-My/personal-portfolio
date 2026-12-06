"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CAM } from "./Starfield";
import { isTouch } from "@/lib/touch";

/*
 * Turns a DOM text element ([data-dust]) into lilac dust in the shared canvas: it reads the
 * element's own text and font, samples the glyphs, and pins the points to the element's box every
 * frame. The dust gathers on arrival, drifts, and parts around the pointer. `broken` makes it glitch
 * apart every few seconds (the error page). The element sets data-live once the dust is up, which
 * the page uses to hide its flat fallback outline.
 */

function sample(el: HTMLElement, count: number) {
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const k = 2;
  const W = Math.max(1, Math.round(r.width * k));
  const H = Math.max(1, Math.round(r.height * k));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * k}px ${cs.fontFamily}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#fff";
  g.fillText(el.textContent ?? "", W / 2, H * 0.53);
  const data = g.getImageData(0, 0, W, H).data;
  const on: number[] = [];
  for (let i = 0; i < W * H; i += 2) if (data[i * 4 + 3] > 128) on.push(i);

  const pos = new Float32Array(count * 3);
  const sc = new Float32Array(count * 3);
  const rd = new Float32Array(count);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < count; i++) {
    const p = on.length ? on[Math.floor(rnd() * on.length)] : 0;
    // box units: -0.5..0.5 on both axes, y up
    pos.set([((p % W) + rnd()) / W - 0.5, 0.5 - (Math.floor(p / W) + rnd()) / H, (rnd() - 0.5) * 0.04], i * 3);
    sc.set([(rnd() - 0.5) * 1.4, (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 2], i * 3);
    rd[i] = rnd();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aScatter", new THREE.BufferAttribute(sc, 3));
  geo.setAttribute("aRand", new THREE.BufferAttribute(rd, 1));
  return geo;
}

const VERT = /* glsl */ `
  attribute vec3 aScatter; attribute float aRand;
  uniform float uTime, uOut, uDpr, uAspect; uniform vec2 uPointer;
  varying float vA; varying float vY;
  void main() {
    float o = clamp(uOut * 1.4 - aRand * 0.4, 0.0, 1.0);
    vec3 p = mix(position, position + aScatter, o * o * (3.0 - 2.0 * o));
    p += 0.003 * vec3(sin(uTime * 1.6 + aRand * 40.0), cos(uTime * 1.3 + aRand * 30.0), 0.0);
    // the pointer parts the dust (measured in screen-true units despite the box's aspect)
    vec2 d = (p.xy - uPointer) * vec2(uAspect, 1.0);
    float push = smoothstep(0.35, 0.0, length(d));
    p.xy += normalize(d + 1e-5) / vec2(uAspect, 1.0) * push * 0.12;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.2 + aRand * 1.8) * uDpr;
    vA = (0.45 + 0.45 * fract(aRand * 9.0)) * (1.0 - o * 0.6);
    vY = clamp(position.y + 0.5, 0.0, 1.0);
  }
`;
const FRAG = /* glsl */ `
  uniform vec3 uColor; uniform vec3 uDeep; uniform float uOpacity; varying float vA; varying float vY;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(mix(uDeep, uColor, vY), smoothstep(0.5, 0.05, d) * vA * uOpacity);
  }
`;

export default function DustText({ selector = "[data-dust]", broken = false }: { selector?: string; broken?: boolean }) {
  const [geo, setGeo] = useState<THREE.BufferGeometry | null>(null);
  const el = useRef<HTMLElement | null>(null);
  const born = useRef(0);
  const seen = useRef(false);
  const touch = useRef(isTouch());
  const pts = useRef<THREE.Points>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uOut: { value: 1 },
          uDpr: { value: 1 },
          uAspect: { value: 1 },
          uOpacity: { value: 0 },
          uPointer: { value: new THREE.Vector2(99, 99) },
          uColor: { value: new THREE.Color("#c4a8ff") },
          uDeep: { value: new THREE.Color("#6d4fd0") },
        },
      }),
    [],
  );

  useEffect(() => {
    const target = document.querySelector<HTMLElement>(selector);
    el.current = target;
    if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let made: THREE.BufferGeometry | null = null;
    let alive = true;
    // sample once the real font has loaded, so the dust has the right shape
    document.fonts.ready.then(() => {
      if (!alive) return;
      made = sample(target, window.innerWidth < 768 ? 9000 : 20000);
      born.current = performance.now();
      target.dataset.live = "";
      setGeo(made);
    });
    return () => {
      alive = false;
      made?.dispose();
      delete target.dataset.live;
    };
  }, [selector]);

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state, dt) => {
    const p = pts.current;
    const box = el.current;
    if (!p || !box) return;
    const W = state.size.width;
    const H = state.size.height;
    const r = box.getBoundingClientRect();
    const vh = 2 * CAM * Math.tan(THREE.MathUtils.degToRad(17.5));
    const vw = vh * (W / H);
    const sx = (r.width / W) * vw;
    const sy = (r.height / H) * vh;
    p.position.set(((r.left + r.width / 2) / W - 0.5) * vw, -((r.top + r.height / 2) / H - 0.5) * vh, state.camera.position.z - CAM);
    p.scale.set(sx, sy, 1);

    const u = (p.material as THREE.ShaderMaterial).uniforms;
    const t = state.clock.elapsedTime;
    u.uTime.value = t;
    u.uDpr.value = state.viewport.dpr * Math.max(1, r.height / 260);
    u.uAspect.value = sx / sy;
    u.uOpacity.value = THREE.MathUtils.damp(u.uOpacity.value, 1, 2, dt);
    if (touch.current) (u.uPointer.value as THREE.Vector2).set(99, 99);
    else (u.uPointer.value as THREE.Vector2).set(((state.pointer.x * vw) / 2 - p.position.x) / sx, ((state.pointer.y * vh) / 2 - p.position.y) / sy);
    // gather when it first comes into view; when broken, glitch partly apart every few seconds
    if (!seen.current) {
      if (r.bottom > 0 && r.top < H) {
        seen.current = true;
        born.current = performance.now();
      } else born.current = performance.now();
    }
    const age = (performance.now() - born.current) / 1000;
    let out = 1 - THREE.MathUtils.smoothstep(age, 0.1, 1.8);
    if (broken && age > 2) {
      const c = (age - 2) % 3.2;
      out = Math.max(out, 0.38 * THREE.MathUtils.smoothstep(c, 2.3, 2.5) * (1 - THREE.MathUtils.smoothstep(c, 2.6, 3.2)));
    }
    u.uOut.value = out;
  });

  if (!geo) return null;
  return <points ref={pts} geometry={geo} material={mat} frustumCulled={false} />;
}
