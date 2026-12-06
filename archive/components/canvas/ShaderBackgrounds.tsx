"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Animated backgrounds drawn inside the shared canvas (no extra WebGL context).
 * Any element with data-fx="rays|silk|grain|ascii" gets a full-bleed quad that is
 * pinned to its on-screen rect every frame, drawn behind every 3D object.
 * Own shaders, inspired by these React Bits backgrounds:
 *   rays  — Falling Rays: pulses of light falling down a fan of thin rays
 *   silk  — Silk Waves: draped silk with soft folds and a sheen
 *   grain — Grain Mass: billowing sheets made of fine drifting grain
 *   ascii — ASCII Stream: characters flowing along streams that fan out of a beam
 */

export type FxKind = "rays" | "silk" | "grain" | "ascii";

const VERT = /* glsl */ `
uniform vec4 uRect; // NDC: left, bottom, right, top
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(mix(uRect.xy, uRect.zw, uv), 0.9999, 1.0); // far: every 3D object stays in front
}
`;

const COMMON = /* glsl */ `
uniform float uTime;
uniform vec2 uRes; // element size in CSS px
uniform vec3 cA, cB, cC, cD;
varying vec2 vUv;
float h11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;

const FRAG: Record<FxKind, string> = {
  rays: /* glsl */ `
${COMMON}
void main() {
  vec2 p = vUv * uRes;
  vec2 uv = p / uRes.y;
  float asp = uRes.x / uRes.y;
  vec2 o = vec2(asp * 0.5, 1.45);                 // fan origin, above the top edge
  vec2 d = uv - o;
  float r = length(d);
  float a = atan(d.x, -d.y);                      // 0 = straight down
  float spread = 0.62 + 0.25 * min(asp, 2.0) / 2.0;
  float N = 17.0;
  float f = (a / spread * 0.5 + 0.5) * N;
  float id = floor(f);
  float inside = step(0.0, f) * step(f, N);
  float perp = abs(fract(f) - 0.5) / N * 2.0 * spread * r * uRes.y; // px from the ray's centre line
  float hsh = h11(id + 3.0);
  float along = (r - 0.45) / 1.35;                 // 0 near the top edge, 1 at the bottom
  // one pulse per ray, falling at its own speed, with a motion-blurred trail behind it
  float head = fract(uTime * (0.06 + hsh * 0.08) + hsh * 9.0) * 1.5 - 0.2;
  float dd = head - along;
  float pulse = dd > 0.0 ? exp(-dd / 0.16) : exp(dd / 0.012);
  float core = exp(-perp * perp / (1.2 + 26.0 * clamp(dd, 0.0, 0.4)));
  float thread = exp(-perp * perp / 0.8) * 0.16 + exp(-perp * perp / 60.0) * 0.03;
  float b = (thread + pulse * core * 1.6) * inside * smoothstep(-0.05, 0.12, along);
  vec3 colr = mix(cA, cB, clamp(along, 0.0, 1.0));
  float glow = exp(-length((uv - vec2(asp * 0.5, 1.05)) * vec2(0.7, 1.6)) * 2.2) * 0.35;
  vec3 c = (colr * b + cA * glow) * smoothstep(0.0, 0.22, vUv.y); // fade out at the bottom edge
  float alpha = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0);
  gl_FragColor = vec4(c / max(alpha, 1e-3), alpha);
  #include <colorspace_fragment>
}
`,
  silk: /* glsl */ `
${COMMON}
void main() {
  vec2 p = vUv * uRes;
  float asp = uRes.x / uRes.y;
  vec2 q = (p / uRes.y - vec2(asp * 0.5, 0.5)) * 2.4;
  float t = uTime * 0.12;
  q = mat2(0.92, -0.39, 0.39, 0.92) * q;
  for (int i = 1; i < 6; i++) {
    float fi = float(i);
    q.x += 0.55 / fi * sin(fi * 1.25 * q.y + t * 1.1 + fi * 0.7);
    q.y += 0.42 / fi * cos(fi * 1.05 * q.x - t + fi * 1.9);
  }
  float s = sin(q.x * 2.4 + q.y * 0.9);
  float fold = 0.5 + 0.5 * s;
  vec3 c = mix(cD, cC, smoothstep(0.0, 0.55, fold));
  c = mix(c, cB, smoothstep(0.45, 0.95, fold));
  c += cA * pow(smoothstep(0.75, 1.0, fold), 4.0) * 0.45;   // sheen on the crests
  float rib = 0.5 + 0.5 * sin((q.x * 1.0 + q.y * 0.35) * 16.0);   // fine woven ribs that follow the folds
  c *= 0.7 + 0.3 * smoothstep(0.1, 0.9, rib);
  c *= 0.82 + 0.18 * sin(q.y * 1.3 + t);                    // slow light across the cloth
  c *= 0.5; // kept deep so paper and lilac type stay readable on top
  float edge = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
  gl_FragColor = vec4(c, edge);
  #include <colorspace_fragment>
}
`,
  grain: /* glsl */ `
${COMMON}
void main() {
  vec2 p = vUv * uRes;
  vec2 uv = p / uRes.y;
  float t = uTime * 0.22;
  float dens = 0.0;
  vec3 acc = vec3(0.0);
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    float x = uv.x;
    float centre = 0.2 + fk * 0.13 + 0.13 * sin(x * 1.5 + t + fk * 1.3) + 0.05 * sin(x * 3.6 - t * 1.4 + fk);
    float thick = 0.045 + 0.035 * (0.5 + 0.5 * sin(x * 2.2 + fk * 2.0 + t * 0.7));
    float dy = (uv.y - centre) / thick;
    float sheet = exp(-dy * dy);
    float lit = clamp(0.5 + 0.45 * dy, 0.0, 1.0);          // lit from above
    dens += sheet * (0.55 + 0.45 * lit);
    acc += sheet * mix(cC, cA, lit);
  }
  vec3 c = acc / max(dens, 1e-3);
  // the sheets are made of grain: cells drift with the flow and light up by density
  vec2 cell = floor((p + vec2(uTime * 16.0, sin(uTime * 0.4) * 5.0)) / 1.5);
  float g = h21(cell);
  float on = step(1.0 - clamp(dens, 0.0, 1.0) * 0.9, g);
  float alpha = clamp(on * 0.95 + dens * 0.1, 0.0, 1.0);
  gl_FragColor = vec4(c, alpha);
  #include <colorspace_fragment>
}
`,
  ascii: /* glsl */ `
${COMMON}
uniform sampler2D uAtlas;
void main() {
  vec2 p = vUv * uRes;
  float cs = 14.0;
  vec2 cell = floor(p / cs);
  vec2 lp = fract(p / cs);
  vec2 c = (cell + 0.5) * cs / uRes.y;
  float asp = uRes.x / uRes.y;
  float xn = c.x / asp;                                   // 0..1 across
  float I = 0.0;
  for (int k = 0; k < 6; k++) {
    float fk = float(k);
    float ang = (fk / 5.0 - 0.5) * 0.85;
    float yy = 0.5 + tan(ang) * xn * 0.55 + 0.03 * sin(xn * 7.0 + uTime * 0.7 + fk);
    float w = 0.008 + xn * 0.05;
    float d = (c.y - yy) / w;
    float flow = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(xn * 18.0 - uTime * 2.4 + fk * 2.1), 3.0);
    I += exp(-d * d) * flow * smoothstep(0.0, 0.08, xn);
  }
  I += exp(-pow((c.y - 0.5) / 0.012, 2.0)) * smoothstep(0.3, 0.0, xn) * 1.2;  // the beam
  float gi = floor(h21(cell + floor(uTime * (2.0 + 8.0 * h21(cell * 1.7)))) * 16.0);
  float glyph = texture2D(uAtlas, vec2((gi + lp.x) / 16.0, lp.y)).r;
  vec3 colr = mix(cA, cB, smoothstep(0.35, 1.0, xn));
  colr = mix(colr, cC, smoothstep(0.85, 1.0, xn) * 0.6);     // warm flare at the end
  float alpha = clamp(glyph * I * 2.2, 0.0, 1.0);
  gl_FragColor = vec4(colr, alpha);
  #include <colorspace_fragment>
}
`,
};

const PALETTE: Record<FxKind, [string, string, string, string]> = {
  rays: ["#c4a8ff", "#9ee7ff", "#000000", "#000000"],
  silk: ["#eceae4", "#c4a8ff", "#5a3db5", "#120f1c"],
  grain: ["#ece4ff", "#000000", "#5a3db5", "#000000"],
  ascii: ["#c4a8ff", "#9ee7ff", "#e3ff3b", "#000000"],
};

function makeAtlas() {
  const chars = "ABCEGKRSXZ023568";
  const c = document.createElement("canvas");
  c.width = 64 * 16;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#fff";
  g.font = "600 46px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 0; i < 16; i++) g.fillText(chars[i], i * 64 + 32, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

function FxQuad({ el, kind }: { el: HTMLElement; kind: FxKind }) {
  const mesh = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const material = useMemo(() => {
    const [a, b, c, d] = PALETTE[kind];
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG[kind],
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        uRect: { value: new THREE.Vector4() },
        uRes: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        cA: { value: new THREE.Color(a) },
        cB: { value: new THREE.Color(b) },
        cC: { value: new THREE.Color(c) },
        cD: { value: new THREE.Color(d) },
        uAtlas: { value: kind === "ascii" ? makeAtlas() : null },
      },
    });
  }, [kind]);
  const reduce = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(
    () => () => {
      geometry.dispose();
      (material.uniforms.uAtlas.value as THREE.Texture | null)?.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const r = el.getBoundingClientRect();
    const W = state.size.width, H = state.size.height;
    m.visible = r.bottom > 0 && r.top < H && r.width > 0;
    if (!m.visible) return;
    const u = (m.material as THREE.ShaderMaterial).uniforms;
    u.uRect.value.set((r.left / W) * 2 - 1, 1 - (r.bottom / H) * 2, (r.right / W) * 2 - 1, 1 - (r.top / H) * 2);
    u.uRes.value.set(r.width, r.height);
    if (!reduce) u.uTime.value += Math.min(dt, 0.05);
  });

  return <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} renderOrder={-10} />;
}

export default function ShaderBackgrounds() {
  const [els, setEls] = useState<{ el: HTMLElement; kind: FxKind }[]>([]);
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      setEls(
        Array.from(document.querySelectorAll<HTMLElement>("[data-fx]")).map((el) => ({ el, kind: el.dataset.fx as FxKind })),
      ),
    );
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <>
      {els.map(({ el, kind }, i) => (
        <FxQuad key={i} el={el} kind={kind} />
      ))}
    </>
  );
}
