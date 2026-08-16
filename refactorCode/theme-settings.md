Here is the Drizzle ORM schema for managing site theme configurations (`theme_settings`), designed for PostgreSQL using JSONB columns to support multi-language attributes, color palettes, typography, and component styling.

##### 1. Database Schema (`theme.ts`)

```typescript
import {
  pgTable,
  serial,
  varchar,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

// TypeScript Types for Theme Configurations
export type LocalizedText = {
  th: string;
  en: string;
};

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

export type TypographyConfig = {
  fontFamily: {
    heading: string;
    body: string;
  };
  baseFontSize: string; // e.g., "16px"
  borderRadius: string; // e.g., "0.5rem"
};

export type ComponentThemeConfig = {
  headerStyle: "sticky" | "fixed" | "static";
  footerStyle: "simple" | "expanded" | "minimal";
  buttonStyle: "rounded" | "pill" | "square";
  cardVariant: "bordered" | "flat" | "elevated";
};

export type ThemeSettingsConfig = {
  themeName: LocalizedText;
  isDarkModeEnabled: boolean;
  lightColors: ColorPalette;
  darkColors?: ColorPalette;
  typography: TypographyConfig;
  components: ComponentThemeConfig;
  customCss?: string;
};

// ======================================================================
// THEME SETTINGS TABLE
// ======================================================================

export const themeSettings = pgTable("theme_settings", {
  id: serial("id").primaryKey(),
  themeKey: varchar("theme_key", { length: 100 }).default("default").notNull().unique(), // e.g., "default", "festival_theme"
  config: jsonb("config").$type<ThemeSettingsConfig>().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

```

---

##### 2. Seed / Payload Example

```json
{
  "themeName": {
    "th": "ธีมมาตรฐานภาครัฐ",
    "en": "Standard Government Theme"
  },
  "isDarkModeEnabled": true,
  "lightColors": {
    "primary": "#0f172a",
    "primaryForeground": "#ffffff",
    "secondary": "#f1f5f9",
    "secondaryForeground": "#0f172a",
    "accent": "#2563eb",
    "accentForeground": "#ffffff",
    "background": "#ffffff",
    "foreground": "#09090b",
    "card": "#ffffff",
    "cardForeground": "#09090b",
    "border": "#e4e4e7",
    "ring": "#2563eb"
  },
  "typography": {
    "fontFamily": {
      "heading": "Sarabun, sans-serif",
      "body": "Inter, Sarabun, sans-serif"
    },
    "baseFontSize": "16px",
    "borderRadius": "0.5rem"
  },
  "components": {
    "headerStyle": "sticky",
    "footerStyle": "expanded",
    "buttonStyle": "rounded",
    "cardVariant": "bordered"
  }
}

```

---

##### Highlights & Capabilities

* **Theme Key Identifier (`theme_key`):** Unique key allowing you to store multiple seasonal or event-based theme configurations (e.g., `"default"`, `"songkran"`, `"night_mode"`) and switch between them dynamically.
* **JSONB Design:** Theme colors, typography rules, component variations, and custom CSS string overrides are stored inside a type-safe JSONB structure[cite: 1, 1].
* **CSS Variable Friendly:** The `lightColors` and `darkColors` JSON payloads easily map directly to Tailwind CSS or CSS root variables (`--primary`, `--background`, `--radius`).