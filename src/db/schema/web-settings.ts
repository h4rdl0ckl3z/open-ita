/**
 * OpenITA — Web settings schema (`refactorCode/web_setting.md`).
 *
 * Key-value site-wide configuration separate from the dynamic layout
 * structures (`sysHeaderConfig` / `sysFooterConfig` — refactorCode §1):
 * localized site name/description, brand assets, contact channels, social
 * links and the maintenance-mode flag live here; general *site*
 * configuration (`web_config.site_config`) stays the theme engine's source
 * and seeds this table (see `src/db/seed/web-settings.ts`).
 *
 * Follows the spec exactly: `serial` PK, JSONB `LocalizedText` fields,
 * `updated_at` only (no `created_at`).
 */
import { boolean, jsonb, pgTable, serial, timestamp, varchar } from "drizzle-orm/pg-core";

import type { LocalizedText } from "@/types/open-ita";

/** Social channel handles/URLs (spec `SocialLinks`). */
export type SocialLinks = {
  facebook?: string;
  youtube?: string;
  line?: string;
  twitter?: string;
};

/** Bilingual keyword list for SEO (spec `metaKeywords`). */
export type MetaKeywords = { th: string[]; en: string[] };

/**
 * Single-row web settings — site identity/brand/contact/SEO that admins
 * edit via `GET/PUT /api/web-settings` (refactorCode/web_setting.md §2).
 */
export const webSettings = pgTable("web_settings", {
  id: serial("id").primaryKey(),
  siteName: jsonb("site_name").$type<LocalizedText>().notNull(),
  siteDescription: jsonb("site_description").$type<LocalizedText>(),
  logoUrl: varchar("logo_url", { length: 500 }),
  faviconUrl: varchar("favicon_url", { length: 500 }),
  contactEmail: varchar("contact_email", { length: 255 }),
  contactPhone: varchar("contact_phone", { length: 50 }),
  socialLinks: jsonb("social_links").$type<SocialLinks>().default({}),
  isMaintenanceMode: boolean("is_maintenance_mode").default(false).notNull(),
  metaKeywords: jsonb("meta_keywords").$type<MetaKeywords>(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/** Full row as returned by a SELECT. */
export type WebSettingsRow = typeof webSettings.$inferSelect;

/** Row shape accepted by INSERT/UPDATE. */
export type NewWebSettingsRow = typeof webSettings.$inferInsert;
