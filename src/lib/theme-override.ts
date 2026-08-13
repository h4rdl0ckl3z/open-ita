/**
 * OpenITA — Theme override store (server-only, demo publish fallback).
 *
 * When no `DATABASE_URL` is configured, the Theme Engine editor's "Save"
 * (`publishTheme` in data-service.ts) writes the active theme to a JSON file
 * at the repo root (`theme-override.json`, gitignored) instead of the
 * `web_config` table. `getOrgTheme()` prefers this file over `mockTheme`, so
 * the standard static-generation flow applies the saved theme on the next
 * `npm run build` — the "publish rebuilds the site" contract (THEME_ENGINE.md
 * §9.4 / §12, Phase 3). With a database configured, publish and read go
 * through the webconfig row and this file is unused.
 */

import { readFileSync, writeFileSync } from "node:fs";

import type { ThemeConfig } from "@/types/open-ita";

/** Demo publish target. `process.cwd()` is the project root during dev/build. */
export const THEME_OVERRIDE_PATH = `${process.cwd()}/theme-override.json`;

/** Reads the saved theme; returns undefined when absent or malformed. */
export function readThemeOverride(): ThemeConfig | undefined {
  try {
    const raw = readFileSync(THEME_OVERRIDE_PATH, "utf8");
    const parsed = JSON.parse(raw) as ThemeConfig;
    if (!parsed || typeof parsed !== "object" || !parsed.tokens?.palette) {
      return undefined;
    }
    return parsed;
  } catch {
    return undefined;
  }
}

/** Writes the theme to the override file (demo publish). */
export function writeThemeOverride(theme: ThemeConfig): void {
  writeFileSync(
    THEME_OVERRIDE_PATH,
    `${JSON.stringify(theme, null, 2)}\n`,
    "utf8",
  );
}
