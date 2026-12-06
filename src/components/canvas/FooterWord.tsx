"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CAM } from "./Starfield";
import { isTouch } from "@/lib/touch";
import { SQUARE } from "@/components/dom/FooterWordmark";

/*
 * ANUJBUILDS in the Atmos-style monoline letters, made of dust that dissolves and gathers again
 * (the "Particle ab" idea from /logo3d, spelled out). Drawn in the main scene (no drei View, which
 * would stop the rest of the scene rendering), riding with the camera and pinned to the footer's
 * [data-footer-word] box every frame.
 */

const STROKE = 18;
const GAP = 20; // must match the monoline preset in dom/FooterWordmark

function sampleWord(count: number) {
  const placed = SQUARE.map((l, i) => ({ ...l, at: SQUARE.slice(0, i).reduce((s, p) => s + p.w + GAP, 0) }));
  const width = placed[placed.length - 1].at + placed[placed.length - 1].w;
  const pad = STROKE / 2;
  const k = 3; // canvas pixels per letter unit
  const W = Math.ceil((width + pad * 2) * k);
  const H = Math.ceil((100 + pad * 2) * k);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.setTransform(k, 0, 0, k, pad * k, pad * k);
  g.strokeStyle = "#fff";
  g.lineWidth = STROKE;
  g.lineJoin = "bevel";
  g.lineCap = "butt";
  for (const l of placed) {
    g.save();
    g.translate(l.at, 0);
    g.stroke(new Path2D(l.d));
    g.restore();
  }
  const data = g.getImageData(0, 0, W, H).data;
  const on: number[] = [];
  for (let i = 0; i < W * H; i++) if (data[i * 4 + 3] > 128) on.push(i);

  // units: the cap height is 1, centred on the origin
  const pos = new Float32Array(count * 3);
  const sc = new Float32Array(count * 3);
  const rd = new Float32Array(count);
  let seed = 11;
  const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < count; i++) {
    const p = on[Math.floor(r() * on.length)];
    const x = ((p % W) + r()) / k - pad - width / 2;
    const y = (Math.floor(p / W) + r()) / k - pad - 50;
    pos.set([x / 100, -y / 100, (r() - 0.5) * 0.06], i * 3);
    sc.set([(r() - 0.5) * 1.6, (r() - 0.5) * 1.2, (r() - 0.5) * 1.4], i * 3);
    rd[i] = r();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aScatter", new THREE.BufferAttribute(sc, 3));
  geo.setAttribute("aRand", new THREE.BufferAttribute(rd, 1));
  return { geo, width: (width + pad * 2) / 100 };
}

const VERT = /* glsl */ `
  attribute vec3 aScatter; attribute float aRand;
  uniform float uTime; uniform float uOut; uniform float uDpr; uniform vec2 uPointer;
  varying float vA; varying float vY;
  void main() {
    float o = clamp(uOut * 1.4 - aRand * 0.4, 0.0, 1.0);
    vec3 p = mix(position, position + aScatter, o * o * (3.0 - 2.0 * o));
    p += 0.004 * vec3(sin(uTime * 2.0 + aRand * 40.0), cos(uTime * 1.7 + aRand * 30.0), 0.0);
    // the pointer blows a soft hole through the dust
    vec2 d = p.xy - uPointer;
    float push = smoothstep(0.45, 0.0, length(d));
    p.xy += normalize(d + 1e-5) * push * 0.16;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.1 + aRand * 1.7) * uDpr;
    vA = (0.4 + 0.45 * fract(aRand * 9.0)) * (1.0 - o * 0.5);
    vY = clamp(position.y + 0.5, 0.0, 1.0);
  }
`;
const FRAG = /* glsl */ `
  uniform vec3 uColor; uniform vec3 uDeep; uniform float uOpacity; varying float vA; varying float vY;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    // lilac at the top fading to deep lilac at the base, like the footer glow
    gl_FragColor = vec4(mix(uDeep, uColor, vY), smoothstep(0.5, 0.05, d) * vA * mix(0.65, 1.0, vY) * uOpacity);
  }
`;

export default function FooterWord() {
  const [mobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  const { geo, width } = useMemo(() => sampleWord(mobile ? 22000 : 48000), [mobile]);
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
          uOut: { value: 0 },
          uDpr: { value: 1 },
          uOpacity: { value: 0 },
          uPointer: { value: new THREE.Vector2(99, 99) },
          uColor: { value: new THREE.Color("#c4a8ff") },
          uDeep: { value: new THREE.Color("#6d4fd0") },
        },
      }),
    [],
  );
  const pts = useRef<THREE.Points>(null);
  const box = useRef<HTMLElement | null>(null);
  const still = useRef(false);
  const touch = useRef(isTouch());

  useEffect(() => {
    still.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = document.querySelector<HTMLElement>("[data-footer-word]");
    box.current = el;
    if (el && !still.current) el.dataset.live = "";
    return () => {
      if (el) delete el.dataset.live;
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((state, dt) => {
    const p = pts.current;
    const el = box.current;
    if (!p || !el || still.current) {
      if (p) p.visible = false;
      return;
    }
    const W = state.size.width;
    const H = state.size.height;
    const r = el.getBoundingClientRect();
    const onScreen = r.bottom > -100 && r.top < H + 100;
    p.visible = onScreen;
    if (!onScreen) return;

    // pin to the footer box on the plane CAM in front of the (flying) camera
    const vh = 2 * CAM * Math.tan(THREE.MathUtils.degToRad(17.5));
    const vw = vh * (W / H);
    const s = ((r.width / W) * vw) / width;
    p.position.set(((r.left + r.width / 2) / W - 0.5) * vw, -((r.top + r.height / 2) / H - 0.5) * vh, state.camera.position.z - CAM);
    p.scale.setScalar(s);

    const u = (p.material as THREE.ShaderMaterial).uniforms;
    const t = state.clock.elapsedTime;
    u.uTime.value = t;
    u.uDpr.value = state.viewport.dpr * Math.max(1, r.width / 900);
    u.uOpacity.value = THREE.MathUtils.damp(u.uOpacity.value, 1, 2, dt);
    // pointer in the word's own units
    const wx = (state.pointer.x * vw) / 2;
    const wy = (state.pointer.y * vh) / 2;
    if (touch.current) (u.uPointer.value as THREE.Vector2).set(99, 99);
    else (u.uPointer.value as THREE.Vector2).set((wx - p.position.x) / s, (wy - p.position.y) / s);
    // 9 s loop: hold, dissolve into dust, gather again
    const c = t % 9;
    u.uOut.value = THREE.MathUtils.smoothstep(c, 6.2, 7.0) * (1 - THREE.MathUtils.smoothstep(c, 7.2, 8.6));
  });

  return <points ref={pts} geometry={geo} material={mat} frustumCulled={false} renderOrder={2} />;
}
