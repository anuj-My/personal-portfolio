"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { GLYPHS, UPM } from "./glyphs";

/*
 * 3D logo marks for anujbuilds, built from the real Clash Display outlines.
 * Each mark is ~1.4 units wide, centred on the origin, facing +Z.
 * Four materials, one per hero system: glass, chrome, blocks, particles.
 */

const LILAC = "#c4a8ff";
const ACID = "#e3ff3b";
const KERN = 0.93; // letters of "ab" overlap a touch, like the wordmark

function rand(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** Extruded, bevelled glyphs, scaled to font units / UPM and centred. */
function extrudeText(text: string, depth = 150) {
  const loader = new SVGLoader();
  let x = 0;
  const parts: THREE.BufferGeometry[] = [];
  for (const ch of text) {
    const g = GLYPHS[ch];
    const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${g.d}"/></svg>`);
    const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth,
      bevelEnabled: true,
      bevelThickness: 26,
      bevelSize: 14,
      bevelSegments: 8,
      curveSegments: 18,
    });
    geo.translate(x, 0, 0);
    parts.push(geo.toNonIndexed());
    x += g.adv * KERN;
  }
  const geo = mergeGeometries(parts)!;
  geo.scale(1 / UPM, 1 / UPM, 1 / UPM);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/** Studio reflections local to a View (no HDR download). */
export function Studio({ warm = false }: { warm?: boolean }) {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} position={[0, 4, 2]} rotation-x={Math.PI / 2} scale={[8, 2, 1]} />
      <Lightformer form="rect" intensity={2.4} color={LILAC} position={[-4, 0.5, 1]} rotation-y={Math.PI / 2} scale={[6, 1, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#ffffff" position={[4, -0.5, 1]} rotation-y={-Math.PI / 2} scale={[6, 0.6, 1]} />
      {warm && <Lightformer form="rect" intensity={1.2} color={ACID} position={[3, -2, -1]} rotation-y={-Math.PI / 3} scale={[4, 0.15, 1]} />}
      <Lightformer form="rect" intensity={2} position={[0, -3, 2]} rotation-x={-Math.PI / 2} scale={[8, 1, 1]} />
      <Lightformer form="ring" intensity={1.5} position={[1.5, 1.5, 5]} scale={2} />
    </Environment>
  );
}

/** Slow sway plus a lean toward the pointer. */
function useSway(speed = 0.35, amount = 0.45) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, Math.sin(t * speed) * amount + state.pointer.x * 0.35, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, Math.sin(t * speed * 0.7) * 0.12 - state.pointer.y * 0.2, 3, dt);
  });
  return ref;
}

// ---------------------------------------------------------------- 1. glass

/** Light bars that drift behind the glass, so the refraction has something to bend. */
function Bars() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    g.children.forEach((c, i) => {
      c.position.x = ((state.clock.elapsedTime * (0.25 + i * 0.07) + i * 0.9) % 4) - 2;
    });
  });
  return (
    <group ref={ref} position={[0, 0, -0.9]}>
      {[LILAC, "#ffffff", LILAC, ACID, LILAC].map((c, i) => (
        <mesh key={i} rotation-z={0.35}>
          <planeGeometry args={[i === 3 ? 0.025 : 0.045, 3.4]} />
          <meshBasicMaterial color={c} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export function GlassMark() {
  const geo = useMemo(() => extrudeText("ab", 220), []);
  const ref = useSway();
  return (
    <>
      <Studio />
      <Bars />
      <group ref={ref} scale={1.7}>
        <mesh geometry={geo}>
          <MeshTransmissionMaterial
            samples={6}
            resolution={512}
            thickness={0.32}
            roughness={0.04}
            ior={1.4}
            chromaticAberration={0.7}
            anisotropicBlur={0.2}
            distortion={0.15}
            distortionScale={0.4}
            temporalDistortion={0.08}
            backside
            backsideThickness={0.25}
            color="#f3eeff"
          />
        </mesh>
      </group>
    </>
  );
}

// ---------------------------------------------------------------- 2. chrome

export function ChromeMark() {
  const geo = useMemo(() => extrudeText("a", 200), []);
  const ref = useSway(0.4, 0.55);
  const dot = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const d = dot.current;
    if (!d) return;
    // the acid dot orbits the letter like a satellite
    const t = state.clock.elapsedTime * 0.9;
    d.position.set(Math.cos(t) * 0.62, Math.sin(t * 2) * 0.08 + 0.18, Math.sin(t) * 0.45);
  });
  return (
    <>
      <Studio warm />
      <group ref={ref} scale={2.1}>
        <mesh geometry={geo}>
          <meshStandardMaterial color="#f2f0f7" metalness={1} roughness={0.08} envMapIntensity={1.8} />
        </mesh>
        <mesh ref={dot}>
          <sphereGeometry args={[0.075, 32, 16]} />
          <meshStandardMaterial color={ACID} emissive={ACID} emissiveIntensity={0.6} roughness={0.3} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}

// ---------------------------------------------------------------- 3. blocks

/** Rasterise a glyph to grid cells (canvas 2D + Path2D). */
function rasterGlyph(ch: string, cells: number) {
  const g = GLYPHS[ch];
  const px = 240;
  const cv = document.createElement("canvas");
  cv.width = cv.height = px;
  const ctx = cv.getContext("2d")!;
  // glyph box: x 0..adv, y -50..750 (font units, y up) → canvas, y flipped
  const s = px / 820;
  ctx.setTransform(s, 0, 0, -s, (px - g.adv * s) / 2, 760 * s);
  ctx.fill(new Path2D(g.d));
  const img = ctx.getImageData(0, 0, px, px).data;
  const out: [number, number][] = [];
  const step = px / cells;
  for (let y = 0; y < cells; y++)
    for (let x = 0; x < cells; x++) {
      const i = ((Math.floor((y + 0.5) * step) * px + Math.floor((x + 0.5) * step)) * 4 + 3) | 0;
      if (img[i] > 128) out.push([x - cells / 2 + 0.5, cells / 2 - y - 0.5]);
    }
  return out;
}

export function BlockMark() {
  const N = 22;
  const unit = 1.9 / N;
  const data = useMemo(() => {
    const cells = rasterGlyph("a", N);
    const r = rand(7);
    const list = cells.flatMap(([x, y]) => [0, 1].map((z) => ({ x, y, z, seed: r(), scatter: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(5) })));
    // one acid block: the top-right of the bowl, the "last block in"
    let acid = 0;
    list.forEach((b, i) => {
      if (b.z === 1 && b.x + b.y > list[acid].x + list[acid].y) acid = i;
    });
    const geo = new RoundedBoxGeometry(unit * 0.9, unit * 0.9, unit * 0.9, 3, unit * 0.18);
    return { list, acid, geo };
  }, [unit]);
  const inst = useRef<THREE.InstancedMesh>(null);
  const ref = useSway(0.35, 0.5);
  const m = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const im = inst.current;
    if (!im) return;
    const t = state.clock.elapsedTime;
    // 7 s loop: hold assembled, burst out, fly back in (staggered)
    const cyc = t % 7;
    data.list.forEach((b, i) => {
      const out = THREE.MathUtils.smoothstep(cyc, 4.6, 5.2) * (1 - THREE.MathUtils.smoothstep(cyc - b.seed * 0.8, 5.6, 6.8));
      const wave = Math.sin(t * 2 + b.x * 0.5 + b.y * 0.4) * 0.012;
      m.position.set(b.x * unit, b.y * unit, (b.z - 0.5) * unit + wave).lerp(b.scatter, out);
      m.rotation.set(out * b.seed * 6, out * b.seed * 4, 0);
      m.scale.setScalar(1 - out * 0.4);
      m.updateMatrix();
      im.setMatrixAt(i, m.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  });

  const colours = useMemo(() => {
    const c = new THREE.Color();
    const arr = new Float32Array(data.list.length * 3);
    data.list.forEach((b, i) => {
      c.set(i === data.acid ? ACID : b.z === 1 ? LILAC : "#8f6fe0");
      c.toArray(arr, i * 3);
    });
    return arr;
  }, [data]);

  return (
    <>
      <Studio />
      <group ref={ref}>
        <instancedMesh ref={inst} args={[data.geo, undefined, data.list.length]}>
          <instancedBufferAttribute attach="instanceColor" args={[colours, 3]} />
          <meshStandardMaterial roughness={0.35} metalness={0.1} />
        </instancedMesh>
      </group>
    </>
  );
}

// ---------------------------------------------------------------- 4. particles

const P_VERT = /* glsl */ `
  attribute vec3 aScatter; attribute float aRand;
  uniform float uTime; uniform float uOut; uniform float uDpr;
  varying float vA;
  void main() {
    float o = clamp(uOut * 1.4 - aRand * 0.4, 0.0, 1.0);
    vec3 p = mix(position, position + aScatter, o * o * (3.0 - 2.0 * o));
    p += 0.006 * vec3(sin(uTime * 2.0 + aRand * 40.0), cos(uTime * 1.7 + aRand * 30.0), 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.5 + aRand * 2.5) * uDpr * 3.4 / -mv.z;
    vA = (0.35 + 0.45 * fract(aRand * 9.0)) * (1.0 - o * 0.5);
  }
`;
const P_FRAG = /* glsl */ `
  uniform vec3 uColor; varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.05, d) * vA);
  }
`;

export function ParticleMark() {
  const { geo, mat } = useMemo(() => {
    const solid = new THREE.Mesh(extrudeText("ab", 150));
    const sampler = new MeshSurfaceSampler(solid).build();
    const n = 14000;
    const pos = new Float32Array(n * 3);
    const sc = new Float32Array(n * 3);
    const rd = new Float32Array(n);
    const r = rand(3);
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      sampler.sample(v);
      v.toArray(pos, i * 3);
      sc.set([(r() - 0.5) * 3, (r() - 0.5) * 2, (r() - 0.5) * 2], i * 3);
      rd[i] = r();
    }
    solid.geometry.dispose();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aScatter", new THREE.BufferAttribute(sc, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(rd, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: P_VERT,
      fragmentShader: P_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uOut: { value: 0 }, uDpr: { value: 1 }, uColor: { value: new THREE.Color(LILAC) } },
    });
    return { geo, mat };
  }, []);
  const pts = useRef<THREE.Points>(null);
  const ref = useSway(0.3, 0.5);
  useFrame((state) => {
    const p = pts.current;
    if (!p) return;
    const u = (p.material as THREE.ShaderMaterial).uniforms;
    const t = state.clock.elapsedTime;
    u.uTime.value = t;
    u.uDpr.value = (state.viewport.dpr * state.size.height) / 600;
    // 6 s loop: hold, dissolve into dust, gather again
    const c = t % 6;
    u.uOut.value = THREE.MathUtils.smoothstep(c, 3.6, 4.4) * (1 - THREE.MathUtils.smoothstep(c, 4.6, 5.8));
  });
  return (
    <group ref={ref} scale={1.7}>
      <points ref={pts} geometry={geo} material={mat} />
    </group>
  );
}

