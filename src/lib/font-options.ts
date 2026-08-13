/**
 * Font registry metadata — pure data, safe to import from both server and
 * client code (no `next/font` here).
 *
 * The actual `next/font/google` instances live in `src/lib/fonts.ts`
 * (server-only) and are keyed by the same `id`s via `FONT_INSTANCES`.
 * `--font-sans` / `--font-heading` are switched at runtime by the theme
 * engine through `cssVar` (see `src/lib/theme-engine.ts`).
 */

import type { BodyFontId, HeadingFontId } from "@/types/open-ita";

export type FontId = BodyFontId | HeadingFontId;

export interface FontOption {
  id: FontId;
  /** CSS variable name assigned by the `next/font` instance (keep in sync with `src/lib/fonts.ts`). */
  variable: string;
  /** CSS var() reference emitted into theme tokens. */
  cssVar: string;
  family: string;
  role: "body" | "heading";
  /** True for standard Thai government fonts (Sarabun / Noto). */
  gov: boolean;
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: "noto-sans",
    variable: "--font-noto-sans-thai",
    cssVar: "var(--font-noto-sans-thai)",
    family: "Noto Sans Thai",
    role: "body",
    gov: true,
  },
  {
    id: "noto-serif",
    variable: "--font-noto-serif-thai",
    cssVar: "var(--font-noto-serif-thai)",
    family: "Noto Serif Thai",
    role: "heading",
    gov: true,
  },
  {
    id: "sarabun",
    variable: "--font-sarabun",
    cssVar: "var(--font-sarabun)",
    family: "Sarabun",
    role: "body",
    gov: true,
  },
  {
    id: "kanit",
    variable: "--font-kanit",
    cssVar: "var(--font-kanit)",
    family: "Kanit",
    role: "body",
    gov: false,
  },
  {
    id: "prompt",
    variable: "--font-prompt",
    cssVar: "var(--font-prompt)",
    family: "Prompt",
    role: "body",
    gov: false,
  },
];

/** id → cssVar lookup for the theme engine's `--font-*` emission. */
export const FONT_CSS_VAR: Record<FontId, string> = Object.fromEntries(
  FONT_OPTIONS.map((font) => [font.id, font.cssVar]),
) as Record<FontId, string>;
