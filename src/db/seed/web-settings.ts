/**
 * OpenITA — Web settings seed (`refactorCode/web_setting.md`).
 *
 * Populates the single `web_settings` row from the **existing** site
 * configuration — the same `SITE_CONFIG` baseline that seeds the
 * `web_config` row (`seed/index.ts` → `seedWebConfig`), so the new table
 * mirrors the org identity instead of starting empty:
 *
 * - `siteName` ← `orgName` (LocalizedText)
 * - `contactEmail` / `contactPhone` ← `contact`
 * - `socialLinks` ← `social` (the webconfig `{ url }` objects flattened to
 *   plain URLs; X maps to the spec's `twitter` key)
 *
 * Idempotent: skips when a row already exists (serial PK, no natural key —
 * same pattern as the navigation seed).
 */
import { getDb } from "@/db";
import { webSettings } from "@/db/schema/web-settings";
import { SITE_CONFIG } from "@/lib/config";

/** Seeds the web_settings row from SITE_CONFIG (no-op when already seeded). */
export async function seedWebSettings(): Promise<void> {
  const db = getDb();

  const existing = await db
    .select({ id: webSettings.id })
    .from(webSettings)
    .limit(1);
  if (existing.length > 0) return;

  const site = SITE_CONFIG;
  await db.insert(webSettings).values({
    siteName: site.orgName,
    contactEmail: site.contact.email,
    contactPhone: site.contact.phone,
    socialLinks: {
      facebook: site.social.facebook.url,
      youtube: site.social.youtube.url,
      line: site.social.line.url,
      twitter: site.social.x.url,
    },
    isMaintenanceMode: false,
  });
}
