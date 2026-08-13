/**
 * OpenITA — Seed data (run: `npm run db:seed`).
 *
 * Seeds the single-organization webconfig row so the production read path
 * (`getOrgTheme` / `getWebConfig` in data-service.ts) has something to serve:
 * org identity from `SITE_CONFIG`, active theme from `mockTheme` (the same
 * document demo mode serves). Idempotent — re-running upserts the row.
 */
import { sql } from "drizzle-orm";

import { db } from "@/db";
import { webConfig } from "@/db/schema/settings";
import { mockTheme } from "@/data/mock-data";
import { DEFAULT_SITE_CONFIG, SITE_CONFIG } from "@/lib/config";

export async function seedWebConfig(): Promise<void> {
  await db
    .insert(webConfig)
    .values({
      organizationId: SITE_CONFIG.organizationId,
      egpId: SITE_CONFIG.egpId,
      orgType: mockTheme.orgType,
      theme: mockTheme,
      themeVersion: mockTheme.version,
      publishedAt: null,
      siteConfig: DEFAULT_SITE_CONFIG,
    })
    .onConflictDoUpdate({
      target: webConfig.organizationId,
      set: {
        egpId: sql`excluded.egp_id`,
        orgType: sql`excluded.org_type`,
        theme: sql`excluded.theme`,
        themeVersion: sql`excluded.theme_version`,
        publishedAt: sql`excluded.published_at`,
        siteConfig: sql`excluded.site_config`,
      },
    });
}

seedWebConfig()
  .then(() => {
    console.log(`Seeded web_config row for "${SITE_CONFIG.organizationId}".`);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Failed to seed web_config:", error);
    process.exit(1);
  });
