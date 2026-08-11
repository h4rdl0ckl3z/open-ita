/**
 * OpenITA — Site configuration.
 * Central place for organisation identity, contact details and the Demo Mode flag.
 */

export const SITE_CONFIG = {
  name: "OpenITA",
  /** Canonical site origin (used for metadata, sitemap and structured data). */
  siteUrl: "https://thungsuk.example.go.th",
  /** When true, the data-service layer serves the bundled mock dataset. */
  isDemoMode: process.env.DEMO_MODE || true,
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
} as const;

export type SiteConfig = typeof SITE_CONFIG;
