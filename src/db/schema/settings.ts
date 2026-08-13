/**
 * OpenITA — Web configuration ("webconfig") schema.
 *
 * One row per organization. The `organization_id` primary key matches
 * `ThemeConfig.organizationId` (and `SITE_CONFIG.organizationId`), so the
 * theme engine's `WHERE organization_id = $1` read (THEME_ENGINE.md §10)
 * lands directly on this table. Multi-tenancy is out of scope for the
 * Community Edition (§11) — the org key stays because it costs nothing and
 * keeps a future multi-org edition a clean fork.
 *
 * The domain shape lives in `src/types/open-ita.ts` (`WebConfig`,
 * `ThemeConfig`, `SiteConfig`, `OrgType`) — the JSONB columns are typed with
 * `$type<…>()` so a row maps to those types and the JSON documents can
 * evolve without migrations. `org_type` reuses the `OrgType` union via
 * `$type` and is enforced by an inline CHECK constraint (not a PG enum type)
 * so adding a value later is a plain column-constraint change.
 */
import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import type { OrgType, SiteConfig, ThemeConfig } from "@/types/open-ita";

export const webConfig = pgTable(
  "web_config",
  {
    /** Matches `ThemeConfig.organizationId` / `SITE_CONFIG.organizationId`. */
    organizationId: text("organization_id").primaryKey(),
    /**
     * Agency identifier in the national e-GP (electronic Government
     * Procurement) system — the /e-gp hub integration key for this org.
     */
    egpId: text("egp_id").notNull(),
    /** Gov vs corporate mode — mirrors `OrgType` in src/types/open-ita.ts. */
    orgType: text("org_type", { enum: ["government", "corporate"] })
      .$type<OrgType>()
      .default("government")
      .notNull(),
    /**
     * Active `ThemeConfig` document (JSONB). `null` → `getOrgTheme()` returns
     * undefined and the site renders with the globals.css defaults.
     */
    theme: jsonb("theme").$type<ThemeConfig | null>(),
    /**
     * Admin-editable site configuration overrides (org identity, contact,
     * social, links, map) as a `SiteConfig` document (JSONB). `null` →
     * `getSiteConfig()` returns the `DEFAULT_SITE_CONFIG` baseline.
     */
    siteConfig: jsonb("site_config").$type<SiteConfig | null>(),
    /** Bumped on every editor publish (mirrors `ThemeConfig.version`). */
    themeVersion: integer("theme_version").default(0).notNull(),
    /** When the current theme was last published (null = never). */
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    // e-GP integrations identify the agency by its registry id.
    uniqueIndex("web_config_egp_id_idx").on(table.egpId),
  ],
);

/** Full row as returned by a SELECT (includes audit timestamps). */
export type WebConfigRow = typeof webConfig.$inferSelect;

/** Row shape accepted by INSERT/UPDATE. */
export type NewWebConfigRow = typeof webConfig.$inferInsert;
