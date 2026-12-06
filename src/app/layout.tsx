import type { Metadata, Viewport } from "next";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import CanvasRoot from "@/components/canvas/CanvasRoot";
import Header from "@/components/dom/Header";
import { Analytics } from "@vercel/analytics/next";
import { coreFontVariables } from "@/lib/fonts";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: site.domain, title: site.title, description: site.description, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = { themeColor: "#0e0e0d", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${coreFontVariables} antialiased`}>
      <body>
        {/* If JS is off, never leave intro-animated content hidden */}
        <noscript>
          <style>{`.js-reveal{visibility:visible!important}.dust-shimmer{display:none}`}</style>
        </noscript>
        {/* keyboard users can jump past the header */}
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-control focus:bg-fg focus:px-4 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        <SmoothScroll>
          {/* Persistent 3D layer (fixed, z-index -1: above page backgrounds, below content) */}
          <CanvasRoot />
          <Header />
          {/* HTML content layer — no z-index on purpose, so section backgrounds can sit beneath the canvas */}
          <main id="main" tabIndex={-1} className="relative outline-none">{children}</main>
        </SmoothScroll>
        {/* page views, only counted on Vercel (locally its script would 404) */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
