"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Mounts its 3D children only once the page element they belong to is within a couple of screens,
 * so their setup work (sampling text into points and so on) never lands on the first load.
 */
export default function WhenNear({ selector, children }: { selector: string; children: ReactNode }) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = document.querySelector(selector);
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "200% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [selector]);
  return near ? <>{children}</> : null;
}
