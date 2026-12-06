"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// WebGL only runs in the browser — never server-render the canvas.
const Scene = dynamic(() => import("./Scene"), { ssr: false });

/**
 * The 3D is decoration, so it loads after the page: once the browser is idle (or after 1.5 s at the
 * latest). The text and buttons are painted and usable before three.js starts downloading.
 */
export default function CanvasRoot() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(go, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(go, 300);
    return () => clearTimeout(t);
  }, []);
  return ready ? <Scene /> : null;
}
