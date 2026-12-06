"use client";

import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, Preload, StatsGl } from "@react-three/drei";
import { Suspense } from "react";
import * as THREE from "three";
import { r3f } from "./tunnel";

const isDev = process.env.NODE_ENV === "development";

/**
 * The single persistent WebGL canvas that sits behind every page.
 * Pages send 3D into it with <Three>…</Three> (see ./tunnel).
 */
export default function Scene() {
  return (
    <Canvas
      aria-hidden // decoration only: every word on the page is in the HTML
      style={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 6], fov: 35, near: 0.1, far: 100 }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.localClippingEnabled = true; // sections can clip their 3D to their own bounds
      }}
    >
      <AdaptiveDpr pixelated={false} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={0.6} />

      <Suspense fallback={null}>
        {/* no environment map: every live object is a shader (particles, stars, dust). The glossy
            light studio used by the logo experiments is in archive/ with them. */}
        <r3f.Out />
        <Preload all />
      </Suspense>

      {/* Dev-only FPS/GPU monitor (r3f-perf breaks Turbopack dev — don't use it) */}
      {isDev && <StatsGl className="!fixed !top-auto !bottom-2 !left-2" />}
    </Canvas>
  );
}
