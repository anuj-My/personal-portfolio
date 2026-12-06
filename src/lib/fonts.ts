import { DM_Sans, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

/*
 * Display: Clash Display (Indian Type Foundry, Fontshare, ITF Free Font License),
 *          self-hosted from src/fonts. Weights 500–700 (700 also serves font-extrabold).
 * Body: DM Sans (same family one-global uses for UI text).
 * Mono: Geist Mono for small technical details only.
 */
export const clash = localFont({
  src: [
    { path: "../fonts/ClashDisplay-500.woff2", weight: "500" },
    { path: "../fonts/ClashDisplay-600.woff2", weight: "600" },
    { path: "../fonts/ClashDisplay-700.woff2", weight: "700" },
  ],
  variable: "--font-clash",
  display: "swap",
});
export const dmSans = DM_Sans({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
export const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const coreFontVariables = [clash, dmSans, geistMono].map((f) => f.variable).join(" ");
