/**
 * OpenITA — Site Config service (web config + web settings + corporate content).
 *
 * Extracted from `data-service.ts` — provides the effective site configuration,
 * publish/write path, and corporate homepage section content.
 */

import { cache } from "react";

import { DEFAULT_SITE_CONFIG, SITE_CONFIG, WEB_CONFIG_ID } from "../config";
import {
  mockCorporateContent,
  mockStats,
  mockTheme,
} from "@/data/mock-data";
import { readThemeOverride } from "../theme-override";
import type {
  CorporateContent,
  SiteConfig,
  ThemeConfig,
  WebConfig,
} from "@/types/open-ita";
import { IS_DEMO_MODE, queryOr } from "./_shared";

/* --------------------------------------------------------------------------
   Derived helpers
   -------------------------------------------------------------------------- */

/** Demo-mode webconfig derived from the editor-saved override file or `mockTheme`. */
function demoWebConfig(): WebConfig {
  const theme = readThemeOverride() ?? mockTheme;
  return {
    egpId: SITE_CONFIG.egpId,
    orgType: theme.orgType,
    theme,
    themeVersion: theme.version,
    publishedAt: null,
    siteConfig: DEFAULT_SITE_CONFIG,
  };
}

/**
 * Deep-merges the admin-editable `siteConfig` overrides over the
 * `DEFAULT_SITE_CONFIG` baseline.
 */
function mergeSiteConfig(overrides: SiteConfig | null): SiteConfig {
  if (!overrides) return DEFAULT_SITE_CONFIG;
  return {
    ...DEFAULT_SITE_CONFIG,
    ...overrides,
    orgName: { ...DEFAULT_SITE_CONFIG.orgName, ...overrides.orgName },
    orgShort: { ...DEFAULT_SITE_CONFIG.orgShort, ...overrides.orgShort },
    contact: {
      ...DEFAULT_SITE_CONFIG.contact,
      ...overrides.contact,
      address: { ...DEFAULT_SITE_CONFIG.contact.address, ...overrides.contact.address },
      hours: { ...DEFAULT_SITE_CONFIG.contact.hours, ...overrides.contact.hours },
    },
    externalLinks: {
      nacc: { ...DEFAULT_SITE_CONFIG.externalLinks.nacc, ...overrides.externalLinks.nacc },
      itas: { ...DEFAULT_SITE_CONFIG.externalLinks.itas, ...overrides.externalLinks.itas },
    },
    social: {
      facebook: { ...DEFAULT_SITE_CONFIG.social.facebook, ...overrides.social.facebook },
      line: { ...DEFAULT_SITE_CONFIG.social.line, ...overrides.social.line },
      youtube: { ...DEFAULT_SITE_CONFIG.social.youtube, ...overrides.social.youtube },
      x: { ...DEFAULT_SITE_CONFIG.social.x, ...overrides.social.x },
    },
  };
}

/* --------------------------------------------------------------------------
   DB query helpers
   -------------------------------------------------------------------------- */

async function queryWebConfigRow(): Promise<WebConfig | undefined> {
  if (!process.env.DATABASE_URL) return undefined;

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
}

async function queryCorporateContent(): Promise<CorporateContent | undefined> {
  const [{ corporateContent }, { getDb }] = await Promise.all([
    import("@/db/schema/content"),
    import("@/db"),
  ]);
  const db = getDb();
  const rows = await db.select().from(corporateContent).limit(1);
  return rows[0]?.content;
}

/** Request-scoped `web_settings` row — single source of truth for identity. */
const getCachedWebSettingsRow = cache(
  async (): Promise<import("@/db/schema/web-settings").WebSettingsRow | undefined> => {
    if (!process.env.DATABASE_URL) return undefined;
    const [{ getDb }, { webSettings }] = await Promise.all([
      import("@/db"),
      import("@/db/schema/web-settings"),
    ]);
    return queryOr(async () => {
      const db = getDb();
      const rows = await db.select().from(webSettings).limit(1);
      return rows[0];
    }, undefined);
  },
);

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

/**
 * The organization's web configuration (webconfig) row. With `DATABASE_URL`
 * the DB is the source of truth; demo mode derives from saved override file.
 */
export async function getWebConfig(): Promise<WebConfig | undefined> {
  if (process.env.DATABASE_URL) {
    const row = await queryOr(() => queryWebConfigRow(), undefined);
    if (row) return row;
  }
  if (IS_DEMO_MODE) return demoWebConfig();
  return undefined;
}

/**
 * The effective site configuration: `DEFAULT_SITE_CONFIG` with the webconfig
 * row's overrides applied, then identity fields overlaid from `web_settings`.
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  const config = await getWebConfig();
  const base = mergeSiteConfig(config?.siteConfig ?? null);

  const row = await getCachedWebSettingsRow();
  if (!row) return base;

  return {
    ...base,
    orgName: row.siteName,
    contact: {
      ...base.contact,
      email: row.contactEmail ?? base.contact.email,
      phone: row.contactPhone ?? base.contact.phone,
    },
    social: {
      facebook: { url: row.socialLinks?.facebook ?? base.social.facebook.url },
      line: { url: row.socialLinks?.line ?? base.social.line.url },
      youtube: { url: row.socialLinks?.youtube ?? base.social.youtube.url },
      x: { url: row.socialLinks?.twitter ?? base.social.x.url },
    },
  };
}

/**
 * Persist admin-edited site configuration overrides onto the org's webconfig
 * row (`site_config` JSONB column). Requires a configured DB.
 */
export async function publishSiteConfig(siteConfig: SiteConfig): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error("No DATABASE_URL configured — cannot persist site config");
  }
  const [{ webConfig }, { getDb }, { eq }] = await Promise.all([
    import("@/db/schema/settings"),
    import("@/db"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const updated = await db
    .update(webConfig)
    .set({ siteConfig })
    .where(eq(webConfig.id, WEB_CONFIG_ID))
    .returning({ id: webConfig.id });
  if (updated.length === 0) {
    throw new Error("webconfig row not found — run `npm run db:seed` first");
  }

  const [{ webSettings }] = await Promise.all([import("@/db/schema/web-settings")]);
  const identity = {
    siteName: siteConfig.orgName,
    contactEmail: siteConfig.contact.email,
    contactPhone: siteConfig.contact.phone,
    socialLinks: {
      facebook: siteConfig.social.facebook.url,
      youtube: siteConfig.social.youtube.url,
      line: siteConfig.social.line.url,
      twitter: siteConfig.social.x.url,
    },
  };
  const rows = await db.select({ id: webSettings.id }).from(webSettings).limit(1);
  if (rows.length > 0) {
    await db
      .update(webSettings)
      .set({ ...identity, updatedAt: new Date() })
      .where(eq(webSettings.id, rows[0].id));
  } else {
    await db.insert(webSettings).values({ ...identity, isMaintenanceMode: false });
  }
}

/**
 * Corporate homepage section content (Theme Engine Phase 4 — features /
 * testimonials / pricing).
 */
export async function getCorporateContent(): Promise<CorporateContent> {
  if (process.env.DATABASE_URL) {
    const content = await queryOr(() => queryCorporateContent(), undefined);
    if (content) return content;
  }
  if (IS_DEMO_MODE) return mockCorporateContent;
  return { features: [], testimonials: [], pricing: [] };
}

/**
 * Users display info (name + email) for given user ids — used to resolve
 * approval-step signers in admin review screens.
 */
export async function getUsersByIds(
  ids: string[],
): Promise<Array<{ id: string; name: string; email: string | null }>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return [];
  if (!process.env.DATABASE_URL) return [];
  try {
    const [{ users }, { getDb }, { inArray }] = await Promise.all([
      import("@/db/schema/auth-schema"),
      import("@/db"),
      import("drizzle-orm"),
    ]);
    return getDb()
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
      })
      .from(users)
      .where(inArray(users.id, unique));
  } catch (error) {
    console.error("getUsersByIds failed:", error);
    return [];
  }
}
