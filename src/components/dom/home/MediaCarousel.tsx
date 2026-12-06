"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type Media =
  | { type: "image"; src: string; alt: string }
  | { type: "video"; src: string; alt: string; poster?: string };

const AUTOPLAY_MS = 4200;

/**
 * Project media in a frame that matches its aspect ratio exactly, so nothing is cropped.
 * One item: shown on its own. Several: a carousel with arrows, dots, swipe and
 * autoplay (paused on hover, off-screen and under reduced motion).
 * Videos play muted and only while they are the visible slide.
 */
export default function MediaCarousel({ media, aspect, sizes }: { media: Media[]; aspect: string; sizes: string }) {
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduce, setReduce] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const drag = useRef<{ x: number; id: number } | null>(null);
  const many = media.length > 1;

  const go = useCallback((i: number) => setIndex((i + media.length) % media.length), [media.length]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => {
      mq.removeEventListener("change", sync);
      io.disconnect();
    };
  }, []);

  // autoplay
  useEffect(() => {
    if (!many || !inView || hover || reduce) return;
    const id = window.setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [many, inView, hover, reduce, index, go]);

  // only the visible video plays
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === index && inView && !reduce) v.play().catch(() => {});
      else v.pause();
    });
  }, [index, inView, reduce]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (many) drag.current = { x: e.clientX, id: e.pointerId };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div
      ref={root}
      className="relative overflow-hidden rounded-[16px] bg-raised"
      style={{ aspectRatio: aspect }}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      aria-roledescription={many ? "carousel" : undefined}
    >
      <ul
        className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {media.map((m, i) => (
          <li
            key={m.src}
            className="relative h-full w-full shrink-0"
            aria-hidden={i !== index}
            aria-roledescription={many ? "slide" : undefined}
            aria-label={many ? `${i + 1} of ${media.length}` : undefined}
          >
            {m.type === "image" ? (
              <Image src={m.src} alt={m.alt} fill sizes={sizes} className="object-contain" draggable={false} priority={false} />
            ) : (
              <video
                ref={(el) => void (videos.current[i] = el)}
                src={m.src}
                poster={m.poster}
                aria-label={m.alt}
                muted
                loop
                playsInline
                preload="metadata"
                controls={reduce}
                className="size-full object-contain"
              />
            )}
          </li>
        ))}
      </ul>

      {many && (
        <>
          <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center">
            <div className="flex items-center gap-1 rounded-full border border-fg/15 bg-ground/80 p-1 shadow-lg backdrop-blur-md">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Previous image"
                className="flex size-8 items-center justify-center rounded-full text-fg transition-colors hover:bg-fg/10"
              >
                <ChevronLeft aria-hidden className="size-4" />
              </button>
              {media.map((m, i) => (
                <button
                  key={m.src}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === index}
                  className="flex h-8 w-5 items-center justify-center"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-[width,background-color] duration-500 ${i === index ? "w-4 bg-lilac" : "w-1.5 bg-fg/35"}`}
                  />
                </button>
              ))}
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Next image"
                className="flex size-8 items-center justify-center rounded-full text-fg transition-colors hover:bg-fg/10"
              >
                <ChevronRight aria-hidden className="size-4" />
              </button>
            </div>
          </div>
          {/* autoplay progress */}
          {!reduce && (
            <span
              key={`${index}-${hover}-${inView}`}
              aria-hidden
              className="absolute top-0 left-0 z-20 h-0.5 w-full origin-left bg-lilac"
              style={{
                animation: inView && !hover ? `carousel-progress ${AUTOPLAY_MS}ms linear forwards` : "none",
                transform: "scaleX(0)",
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
