/**
 * OpenITA — Site configuration.
 * Central place for organisation identity, contact details and the Demo Mode flag.
 *
 * The admin-editable content (identity, contact, social, links, map) lives in
 * `DEFAULT_SITE_CONFIG` — the typed baseline stored in the webconfig
 * `site_config` JSONB column. `SITE_CONFIG` spreads it and adds the
 * non-editable identity/env fields (`egpId`, `isDemoMode`), so existing
 * `SITE_CONFIG.…` consumers keep working while `getSiteConfig()` in
 * data-service.ts can serve DB overrides.
 *
 * Single-org by design (Community Edition — no multi-tenancy): there is no
 * org key anywhere; the `web_config` table is a single fixed row identified
 * by `WEB_CONFIG_ID` (see `src/db/schema/settings.ts`).
 */

import type { SiteConfig } from "@/types/open-ita";

/**
 * Default (code) site configuration — the baseline admins can override via
 * the webconfig row's `site_config` JSONB column. `getSiteConfig()` in
 * data-service.ts deep-merges DB overrides on top of this.
 */
export const DEFAULT_SITE_CONFIG: SiteConfig = {
  name: "OpenITA",
  /** Canonical site origin (used for metadata, sitemap and structured data). */
  siteUrl: "https://thungsuk.example.go.th",
  orgName: {
    th: "องค์การบริหารส่วนตำบลทุ่งสุข",
    en: "Thung Suk Subdistrict Administrative Organization",
  },
  orgShort: {
    th: "อบต. ทุ่งสุข",
    en: "TSAO Thung Suk",
  },
  contact: {
    email: "info@thungsuk.go.th",
    phone: "0-1234-5678",
    address: {
      th: "123 หมู่ 4 ตำบลทุ่งสุข อำเภอเมือง จังหวัดสมุทรปราการ 10270",
      en: "123 Moo 4, Thung Suk Subdistrict, Mueang District, Samut Prakan 10270, Thailand",
    },
    hours: {
      th: "จันทร์–ศุกร์ 08.30–16.30 น.",
      en: "Mon–Fri 08:30–16:30",
    },
  },
  externalLinks: {
    nacc: {
      th: "สำนักงานคณะกรรมการป้องกันและปราบปรามการทุจริตแห่งชาติ",
      en: "Office of the NACC",
      url: "https://www.nacc.go.th",
    },
    itas: {
      th: "ระบบ ITAS — ศูนย์รวมข้อมูล ITA",
      en: "ITAS Portal — ITA data hub",
      url: "https://itas.nacc.go.th",
    },
  },
  /** Official social media channels (labels live in the dictionaries). */
  social: {
    facebook: { url: "https://www.facebook.com/thungsuktsao" },
    line: { url: "https://line.me/R/ti/p/@thungsuktsao" },
    youtube: { url: "https://www.youtube.com/@thungsuktsao" },
    x: { url: "https://x.com/thungsuktsao" },
  },
  /** OpenStreetMap embed for the footer location map (no API key required). */
  mapEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=100.57%2C13.58%2C100.63%2C13.62&layer=mapnik&marker=13.599%2C100.597",
};

/** Fixed primary key of the single `web_config` row (single-org — no org key). */
export const WEB_CONFIG_ID = "default";

/**
 * Parse a boolean env flag reliably: `1/true/yes/on` → true,
 * `0/false/no/off/""` → false, unset → `fallback`. (A naive
 * `!!process.env.X` would treat the string "false" as truthy, and the old
 * `value !== "false"` check treated "0", "no" or an empty value as true.)
 */
function envBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on") {
    return true;
  }
  return false;
}

export const SITE_CONFIG = {
  ...DEFAULT_SITE_CONFIG,
  /** Agency identifier in the national e-GP procurement system (webconfig `egp_id`). */
  egpId: "tsao-thungsuk",
  /**
   * When true, the data-service layer serves the bundled mock dataset as a
   * fallback. `DEMO_MODE=false` (or `0`/`no`/`off`) disables demo mode;
   * `true`/`1`/`yes`/`on` enables it; unset defaults to true (out-of-box
   * demo experience, see README).
   */
  isDemoMode: envBool(process.env.DEMO_MODE, true),
};
