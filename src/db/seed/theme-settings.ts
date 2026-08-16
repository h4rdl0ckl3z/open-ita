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

/** Seeds the default theme_settings row (no-op when already seeded). */
export async function seedThemeSettings(): Promise<void> {
  const db = getDb();

  const existing = await db
    .select({ id: themeSettings.id })
    .from(themeSettings)
    .where(eq(themeSettings.themeKey, "default"))
    .limit(1);
  if (existing.length > 0) return;

  await db.insert(themeSettings).values({
    themeKey: "default",
    config: defaultConfig,
    isActive: true,
  });
}
