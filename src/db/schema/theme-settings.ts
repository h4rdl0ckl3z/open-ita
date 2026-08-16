/**
 * OpenITA — Theme settings (`refactorCode/theme-settings.md`).
 *
 * Stores named, switchable site theme configurations in a single JSONB
 * `config` document (colors, typography, component variants, custom CSS).
 * `theme_key` is unique so seasonal / event themes (e.g. "default",
 * "songkran", "night_mode") can coexist and be activated via `is_active`
 * without schema changes. The payload maps 1:1 to CSS custom properties
 * (`--primary`, `--background`, `--radius`, …) — see `src/lib/theme-engine.ts`
 * for the runtime renderer.
 */
import {
  boolean,
  jsonb,
  pgTable,
  serial,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

import type { LocalizedText } from "@/types/open-ita";

/** Color palette — maps directly to CSS root variables. */
export type ColorPalette = {
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  border: string;
  ring: string;
};

/** Typography rules for the theme. */
export type TypographyConfig = {
  fontFamily: {
    heading: string;
    body: string;
  };
  /** e.g. "16px" */
  baseFontSize: string;
  /** e.g. "0.5rem" */
  borderRadius: string;
};

/** Component-level visual variants. */
export type ComponentThemeConfig = {
  headerStyle: "sticky" | "fixed" | "static";
  footerStyle: "simple" | "expanded" | "minimal";
  buttonStyle: "rounded" | "pill" | "square";
  cardVariant: "bordered" | "flat" | "elevated";
};

/** The full theme payload stored in `theme_settings.config`. */
export type ThemeSettingsConfig = {
  themeName: LocalizedText;
  isDarkModeEnabled: boolean;
  lightColors: ColorPalette;
  darkColors?: ColorPalette;
  typography: TypographyConfig;
  components: ComponentThemeConfig;
  customCss?: string;
};

/** Named, switchable theme configuration rows. */
export const themeSettings = pgTable("theme_settings", {
  id: serial("id").primaryKey(),
  /** Unique theme identifier, e.g. "default", "festival_theme". */
  themeKey: varchar("theme_key", { length: 100 })
    .default("default")
    .notNull()
    .unique(),
  /** The full { colors, typography, components, css } bundle. */
  config: jsonb("config").$type<ThemeSettingsConfig>().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export type ThemeSettingsRow = typeof themeSettings.$inferSelect;
export type NewThemeSettingsRow = typeof themeSettings.$inferInsert;
