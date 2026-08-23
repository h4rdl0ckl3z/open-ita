/**
 * OpenITA — Theme service (theme engine + theme settings).
 *
 * Extracted from `data-service.ts` — provides the active theme, publish
 * path, theme presets, and theme-settings list.
 */

import { SITE_CONFIG, WEB_CONFIG_ID } from "../config";
import { mockTheme, mockThemePresets } from "@/data/mock-data";
import { readThemeOverride, writeThemeOverride } from "../theme-override";
import type { ThemeConfig, ThemePreset } from "@/types/open-ita";
import type { ThemeSettingsConfig } from "@/db/schema/theme-settings";
import { IS_DEMO_MODE, queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   Types
   -------------------------------------------------------------------------- */

/** A `theme_settings` row with its config parsed for admin UI use. */
export type ThemeSettingsListItem = {
  id: number;
  themeKey: string;
  isActive: boolean;
  config: ThemeSettingsConfig;
};

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

/**
 * Active Theme Engine configuration — DB-first; demo mode prefers the
 * editor-saved override file over `mockTheme`. `undefined` → the layout
 * skips token injection and renders globals.css defaults.
 */
export async function getOrgTheme(): Promise<ThemeConfig | undefined> {
  if (process.env.DATABASE_URL) {
    const { getWebConfig } = await import("./site-config");
    const config = await queryOr(async () => {
      const [{ webConfig }, { getDb }, { eq }] = await Promise.all([
        import("@/db/schema/settings"),
        import("@/db"),
        import("drizzle-orm"),
      ]);
      const db = getDb();
      const rows = await db
        .select()
        .from(webConfig)
        .where(eq(webConfig.id, WEB_CONFIG_ID))
        .limit(1);
      const row = rows[0];
      if (!row) return undefined;
      return {
        egpId: row.egpId,
        orgType: row.orgType,
        theme: row.theme,
        themeVersion: row.themeVersion,
        publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
        siteConfig: row.siteConfig,
      };
    }, undefined);
    if (config?.theme) return config.theme;
  }
  if (IS_DEMO_MODE) return readThemeOverride() ?? mockTheme;
  return undefined;
}

/**
 * The active `theme_settings` row's config — the DB-switchable theme layer.
 * `undefined` → no theme is activated there and the web_config theme applies.
 */
export async function getActiveThemeSettings(): Promise<
  ThemeSettingsConfig | undefined
> {
  if (!process.env.DATABASE_URL) return undefined;

  return queryOr(async () => {
    const [{ themeSettings }, { getDb }, { desc, eq }] = await Promise.all([
      import("@/db/schema/theme-settings"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
    const db = getDb();
    const rows = await db
      .select()
      .from(themeSettings)
      .where(eq(themeSettings.isActive, true))
      .orderBy(desc(themeSettings.id))
      .limit(1);
    return rows[0]?.config;
  }, undefined);
}

/** All `theme_settings` rows for the admin theme table — WCAG contrast check. */
export async function getThemeSettingsList(): Promise<ThemeSettingsListItem[]> {
  if (!process.env.DATABASE_URL) return [];

  const [{ themeSettings }, { getDb }, { asc }] = await Promise.all([
    import("@/db/schema/theme-settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const rows = await db
    .select({
      id: themeSettings.id,
      themeKey: themeSettings.themeKey,
      isActive: themeSettings.isActive,
      config: themeSettings.config,
    })
    .from(themeSettings)
    .orderBy(asc(themeSettings.id));
  return rows;
}

/**
 * Publish a Theme Engine configuration — bumps the version and persists:
 * with DB the web_config row is upserted; without one the demo override
 * file is written. Returns the new version.
 */
export async function publishTheme(theme: ThemeConfig): Promise<number> {
  const current = await getOrgTheme();
  const version = (current?.version ?? 0) + 1;
  const next = { ...theme, version };

  if (!process.env.DATABASE_URL) {
    writeThemeOverride(next);
    return version;
  }

  const [{ webConfig }, { getDb }, { sql }] = await Promise.all([
    import("@/db/schema/settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  await db
    .insert(webConfig)
    .values({
      id: WEB_CONFIG_ID,
      egpId: SITE_CONFIG.egpId,
      orgType: next.orgType,
      theme: next,
      themeVersion: version,
      publishedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: webConfig.id,
      set: {
        egpId: sql`excluded.egp_id`,
        orgType: sql`excluded.org_type`,
        theme: sql`excluded.theme`,
        themeVersion: sql`excluded.theme_version`,
        publishedAt: sql`excluded.published_at`,
      },
    });
  return version;
}

/** Selectable theme presets for the theme editor. */
export async function getThemePresets(): Promise<ThemePreset[]> {
  return mockThemePresets;
}
