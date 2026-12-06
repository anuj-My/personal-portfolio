"use client"; // error boundaries must be client components

import Link from "next/link";
import "./globals.css";
import { coreFontVariables } from "@/lib/fonts";

/*
 * Last resort when the root layout itself fails: no header, no canvas, no providers, just the
 * site's ground, type and horizon glow, and a way to retry.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  console.error(error);
  return (
    <html lang="en" className={`${coreFontVariables} antialiased`}>
      <body>
        <title>Something broke · anujbuilds.dev</title>
        <div aria-hidden className="ambient-glow" />
        <main className="container-site flex min-h-svh flex-col items-center justify-center gap-8 text-center">
          <p aria-hidden className="font-display text-[clamp(7rem,2rem+22vw,20rem)] leading-[0.85] font-bold text-transparent [-webkit-text-stroke:1.5px_var(--color-lilac)]">
            oops
          </p>
          <div className="flex max-w-xl flex-col items-center gap-4">
            <h1 className="font-display text-h2 font-bold tracking-[-0.01em]">
              Something <span className="text-brand">broke</span>.
            </h1>
            <p className="text-lead text-fg-soft">The site hit an error it couldn&apos;t recover from. Reloading usually fixes it.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex h-13 items-center justify-center rounded-full bg-fg px-7 text-base font-medium text-ground transition-colors hover:bg-lilac hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              Try again
            </button>
            <Link
              href="/"
              className="inline-flex h-13 items-center justify-center rounded-full border border-line-strong px-7 text-base font-medium text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              Back home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
