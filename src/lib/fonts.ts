/**
 * OpenITA — `next/font/google` instances.
 * Server-only module (imported by the root layout): `next/font` must never be
 * imported into client components.
 *
 * All selectable theme families are statically pre-loaded here; the root
 * layout applies only the CSS variable classes of the *active* theme fonts
 * (plus Geist Mono), so unused families are tree-shaken from the emitted CSS.
 * Font *switching* happens at runtime via the `--font-sans` / `--font-heading`
 * custom properties emitted by `tokensToCss` (see `src/lib/theme-engine.ts`
 * and `src/lib/font-options.ts`).
 */

import {
  Geist_Mono,
  Kanit,
  Noto_Sans_Thai,
  Noto_Serif_Thai,
  Prompt,
  Sarabun,
} from "next/font/google";

import type { FontId } from "./font-options";

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-noto-serif-thai",
  subsets: ["latin", "thai"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const sarabun = Sarabun({
  variable: "--font-sarabun",
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const prompt = Prompt({
  variable: "--font-prompt",
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * Map of font id → next/font instance. `variable` here must stay in sync with
 * the `variable` field in `src/lib/font-options.ts`.
 */
const FONT_INSTANCES: Record<FontId, { variable: string }> = {
  "noto-sans": notoSansThai,
  "noto-serif": notoSerifThai,
  sarabun,
  kanit,
  prompt,
};

/**
 * CSS variable class names for the given font ids — applied to `<html>` so
 * only the active theme families (plus Geist Mono) are referenced and loaded.
 */
export function fontVariableClasses(ids: FontId[]): string[] {
  return [...new Set(ids)].map((id) => FONT_INSTANCES[id].variable);
}
