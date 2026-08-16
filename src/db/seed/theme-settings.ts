/**
 * OpenITA — Theme settings seed (`refactorCode/theme-settings.md` §2).
 *
 * Seeds the "default" government theme (`theme_key = 'default'`) with the
 * payload from the spec — light palette, Sarabun/Inter typography, and the
 * standard component variants. Idempotent: skips when a `default` row
 * already exists (unique `theme_key`).
 */
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import {
  themeSettings,
  type ColorPalette,
  type ThemeSettingsConfig,
} from "@/db/schema/theme-settings";

const defaultConfig: ThemeSettingsConfig = {
  themeName: {
    th: "ธีมมาตรฐานภาครัฐ",
    en: "Standard Government Theme",
  },
  isDarkModeEnabled: true,
  lightColors: {
    primary: "#0f172a",
    primaryForeground: "#ffffff",
    secondary: "#f1f5f9",
    secondaryForeground: "#0f172a",
    accent: "#2563eb",
    accentForeground: "#ffffff",
    background: "#ffffff",
    foreground: "#09090b",
    card: "#ffffff",
    cardForeground: "#09090b",
    border: "#e4e4e7",
    ring: "#2563eb",
  },
  // Dark palette keeps the same navy/blue identity: slate surfaces with a
  // light primary and a blue accent that still clears WCAG AA (4.5:1). The
  // theme engine emits these via `html:root.dark`, so dark mode follows the
  // active theme instead of falling back to the globals.css defaults.
  darkColors: {
    primary: "#e2e8f0",
    primaryForeground: "#0f172a",
    secondary: "#1e293b",
    secondaryForeground: "#e2e8f0",
    accent: "#2563eb",
    accentForeground: "#ffffff",
    background: "#0f172a",
    foreground: "#f1f5f9",
    card: "#1e293b",
    cardForeground: "#f8fafc",
    border: "rgba(255, 255, 255, 0.1)",
    ring: "#3b82f6",
  },
  typography: {
    fontFamily: {
      heading: "Sarabun, sans-serif",
      body: "Inter, Sarabun, sans-serif",
    },
    baseFontSize: "16px",
    borderRadius: "0.5rem",
  },
  components: {
    headerStyle: "sticky",
    footerStyle: "expanded",
    buttonStyle: "rounded",
    cardVariant: "bordered",
  },
};

/**
 * Seeds the default theme_settings row (no-op when already seeded). Rows
 * seeded before `darkColors` existed are upgraded in place only when their
 * light palette still matches the seed's (i.e. the row was never customized
 * through the admin UI) — a customized theme is left untouched.
 */
export async function seedThemeSettings(): Promise<void> {
  const db = getDb();

  const existing = await db
    .select({ id: themeSettings.id, config: themeSettings.config })
    .from(themeSettings)
    .where(eq(themeSettings.themeKey, "default"))
    .limit(1);
  if (existing.length === 0) {
    await db.insert(themeSettings).values({
      themeKey: "default",
      config: defaultConfig,
      isActive: true,
    });
    return;
  }

  const row = existing[0];
  const config = row.config;
  // The DB row may store palette keys in a different order (jsonb), so compare
  // value-per-key instead of JSON.stringify.
  const lightColors = config.lightColors ?? {};
  const untouched = (
    Object.keys(defaultConfig.lightColors) as Array<keyof ColorPalette>
  ).every((k) => lightColors[k] === defaultConfig.lightColors[k]);
  if (config.darkColors || !untouched) {
    return;
  }
  await db
    .update(themeSettings)
    .set({ config: defaultConfig })
    .where(eq(themeSettings.id, row.id));
}
