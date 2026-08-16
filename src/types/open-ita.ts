/**
 * OpenITA — Core domain models.
 * Aligned with the NACC Integrity and Transparency Assessment (ITA) indicators O1–O41.
 */

/** A string that has both Thai and English variants. */
export type LocalizedText = {
  th: string;
  en: string;
};

/** Document categories mapped to the ITA indicator bands. */
export type ItaCategory = "policy" | "procurement" | "hr" | "budget";

/** Publication readiness of an ITA disclosure. */
export type ItaStatus = "published" | "preparing" | "pending";

/**
 * Document lifecycle status of an ITA disclosure — the review/approval
 * workflow (plan: docs/en/ita-indicators-plan.md §8.1). Distinct from
 * `ItaStatus`, which is the dashboard readiness of the indicator.
 */
export type ItaDocumentStatus =
  | "draft"
  | "pending_review"
  | "rejected"
  | "published"
  | "archived";

/** ITA indicator group — mirrors the O1–O41 bands defined by the NACC. */
export type ItaGroup = "basic" | "procurement" | "hr" | "integrity";

/**
 * A Tiptap / ProseMirror document node (JSON). Loose by design — the editor
 * writes it, the renderer (src/lib/tiptap-render.ts) interprets it.
 */
export type RichTextJson = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichTextJson[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
  [key: string]: unknown;
};

/** Readiness of one structured data component (องค์ประกอบด้านข้อมูล). */
export type ItaComponentStatus =
  | "pending"
  | "in_progress"
  | "ready"
  | "published";

/**
 * One structured data component (องค์ประกอบด้านข้อมูล) of an ITA indicator
 * topic — a checklist entry with evidence URLs and a readiness status,
 * authored in the `/ita/[itaId]` editor and persisted inside `posts.content`.
 */
export interface ItaDataComponent {
  /** Stable key within the post, e.g. "o1" (manual OIT item) or a custom slug. */
  code: string;
  /** Bilingual component name (pre-filled from the manual template). */
  title: LocalizedText;
  /** Readiness of this component (pending → in_progress → ready → published). */
  status: ItaComponentStatus;
  /** Evidence / attachment URLs (PDFs, published pages, e-GP links…). */
  fileUrls: string[];
  /** Free-form notes for this component (what was published, caveats…). */
  notes?: LocalizedText;
}

/** Bilingual Tiptap/ProseMirror body for an ITA indicator post (composed in
 * the `/ita/[itaId]` editor, persisted in `posts.content`). In addition to
 * the free-form prose body, a post carries the structured
 * องค์ประกอบด้านข้อมูล checklist (`components`). */
export type ItaPostContent = {
  th: RichTextJson;
  en: RichTextJson;
  /** Structured data-component checklist for the linked indicator. */
  components?: ItaDataComponent[];
};

export interface ItaDocument {
  id: string;
  /** e.g. "O1", "O14", "O36" */
  itaCode: string;
  title: LocalizedText;
  category: ItaCategory;
  fileUrl: string;
  fileSize: string;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
  downloadCount: number;
}

/* -------------------------------------------------------------------------- */
/* Governance & ITA document workflow (plan: docs/en/ita-indicators-plan.md §7–§8) */
/* -------------------------------------------------------------------------- */

/**
 * An internal division (กอง/สำนัก/กลุ่มงาน) that owns indicators and their
 * disclosure documents — the scoping unit for RBAC (a Finance officer only
 * edits O11–O17). Persisted in `departments`.
 */
export interface Department {
  id: string;
  /** Stable machine code, e.g. "FINANCE" / "PROCUREMENT". */
  code: string;
  name: LocalizedText;
  description?: string;
  /** ISO timestamp */
  createdAt: string;
  updatedAt: string;
}

/**
 * One published revision of an ITA disclosure document (v1.0, v1.1, …) —
 * kept so the original evidence can be produced if the NACC requests it.
 * Persisted in `ita_document_versions`.
 */
export interface ItaDocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  fileUrl: string;
  fileName: string;
  /** File size in bytes. */
  fileSize: number;
  uploadedById: string;
  changeNote?: string;
  uploadedAt: string;
}

/**
 * Immutable audit-trail entry recording every governance action
 * (CREATE / UPDATE / APPROVE / DELETE) with who, when and from where.
 * Persisted in `audit_logs`.
 */
export interface AuditLog {
  id: string;
  /** e.g. "CREATE_DOCUMENT", "APPROVE_DOCUMENT". */
  action: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  userId?: string;
  departmentId?: string;
  documentId?: string;
  createdAt: string;
}

export interface NewsItem {
  id: string;
  /**
   * Optional ITA indicator code (O1–O41) this post is linked to — lets a
   * post stand in for an indicator's disclosure body (persisted in the
   * `posts.ita_id` column).
   */
  itaId?: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  /** Full article body, paragraphs separated by blank lines. */
  body: LocalizedText;
  category: LocalizedText;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
  /** Optional downloadable announcement attachment (e.g. a job posting PDF). */
  fileUrl?: string;
  fileSize?: string;
  /**
   * Optional rich media for news items (typically the events category):
   * a cover image shown on cards and as the article hero, a photo gallery,
   * a self-hosted video and/or an embedded YouTube video. All optional —
   * a plain text post needs none of them.
   */
  media?: {
    /** Featured image shown as the card thumbnail and article hero. */
    coverImage?: string;
    /** Photo gallery images rendered on the detail page (lightbox). */
    images?: string[];
    /** Self-hosted video file (mp4/webm) rendered with a <video> player. */
    videoUrl?: string;
    /** YouTube video ID embedded on the detail page (lazy iframe). */
    youtubeId?: string;
  };
  /** Optional structured job-vacancy meta — marks the item as a job announcement. */
  jobMeta?: {
    department: LocalizedText;
    /** Employment type, e.g. "พนักงานจ้างตามภารกิจ". */
    type: LocalizedText;
    /** ISO date by which applications must be received, YYYY-MM-DD */
    deadline: string;
  };
  /**
   * Optional bilingual Tiptap body — composed in the `/ita/[itaId]` editor
   * for the linked ITA indicator (persisted in `posts.content`).
   */
  content?: ItaPostContent;
}

export interface ItaIndicator {
  code: string;
  title: LocalizedText;
  group: ItaGroup;
  status: ItaStatus;
  /** 0–100 disclosure completeness score. */
  score: number;
  /**
   * Optional custom link target ("Sidebar custom redirect URL"). When set,
   * sidebar/dashboard links point here instead of the indicator's post page
   * (`/ita/[code]`, which renders the Tiptap-authored body) — for disclosures
   * hosted elsewhere. A leading `/` is treated as a site path and
   * locale-prefixed; anything else (e.g. `https://…`) is used as-is.
   */
  redirectUrl?: string;
}

/** Annual ITA assessment report, archived by Buddhist Era fiscal year. */
export interface ArchiveReport {
  id: string;
  /** Buddhist Era fiscal year, e.g. 2569 (= CE 2026). */
  fiscalYear: number;
  title: LocalizedText;
  fileUrl: string;
  fileSize: string;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
  /** 0–100 transparency score for that year. */
  score: number;
}

export interface OrgStats {
  indicatorsTotal: number;
  documentsTotal: number;
  downloadsTotal: number;
  /** Latest ITA transparency score (0–100). */
  transparencyScore: number;
}

/** e-Service groups per the LAO e-Service menu structure. */
export type EServiceCategory = "citizen" | "business" | "tracking";

/** Delivery channel of an e-service (drives the status badge). */
export type EServiceStatus = "online" | "inperson" | "hybrid";

export interface EServiceStep {
  title: LocalizedText;
  desc: LocalizedText;
}

/** A public procurement (e-GP) announcement — homepage Main Content + /e-gp hub. */
export interface ProcurementNotice {
  id: string;
  title: LocalizedText;
  /** Announcement reference number, e.g. "ฉ. 12/2569". */
  refNo: LocalizedText;
  /** Procurement method, e.g. "ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)". */
  method: LocalizedText;
  /** Owning division, e.g. "กองช่าง". */
  department: LocalizedText;
  /** Approved budget for the project. */
  budget: LocalizedText;
  /** Longer introduction shown on the notice detail page. */
  description: LocalizedText;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
  /** ISO date by which bids must be submitted, YYYY-MM-DD (optional). */
  deadline?: string;
  fileUrl: string;
  fileSize: string;
}

/** A public job vacancy — homepage Main Content. */
export interface JobOpening {
  id: string;
  title: LocalizedText;
  department: LocalizedText;
  /** Employment type, e.g. "พนักงานจ้างตามภารกิจ". */
  type: LocalizedText;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
  /** ISO date by which applications must be received, YYYY-MM-DD */
  deadline: string;
  fileUrl?: string;
  fileSize?: string;
}

/**
 * Theme Engine — domain models.
 * A `ThemeConfig` fully describes the look (palette, fonts, shape) and the
 * homepage layout (hero style + ordered, toggleable sections). It is stored
 * as a JSON document (mock in demo mode, DB column in production) and
 * rendered to CSS variables by `src/lib/theme-engine.ts`.
 */

/** The organisation type drives which sections/presets are relevant. */
export type OrgType = "government" | "corporate";

/** Selectable first-fold (hero) templates — see THEME_ENGINE.md §8. */
export type HeroStyle = "gov-slider" | "search-centric" | "executive-split";

/** Global corner-radius mood — drives `--radius` (and later shadows). */
export type ShapePreset = "sharp" | "rounded";

/** Body font families that can be selected as `fontFamily`. */
export type BodyFontId = "noto-sans" | "sarabun" | "kanit" | "prompt";

/** Heading font families that can be selected as `fontHeading`. */
export type HeadingFontId = "noto-serif" | "sarabun" | "kanit" | "prompt";

/**
 * Homepage section block types. Existing gov blocks map to components in
 * `src/components/`; the corporate blocks are implemented in Phase 4
 * (THEME_ENGINE.md §8.3).
 */
export type SectionType =
  // existing gov blocks
  | "stats"
  | "e-service-grid"
  | "news-feed"
  | "announcements"
  | "open-data"
  | "gov-ita"
  // new corporate blocks (Phase 4)
  | "features"
  | "testimonials"
  | "pricing"
  | "contact-map";

/** One entry of the homepage section list (order + visibility). */
export interface ThemeSection {
  id: string; // e.g. "sec-1"
  type: SectionType;
  visible: boolean;
  order: number;
}

/**
 * Color values are valid CSS colors (hex or `oklch(...)`), injected as CSS
 * custom properties on `html` (see `src/lib/theme-engine.ts`). Keys map to
 * the design tokens in `src/app/globals.css`; the remaining tokens (card,
 * popover, sidebar, chart, ring, border…) keep their globals.css defaults.
 */
export interface ThemePalette {
  primary: string; // --primary
  primaryForeground: string; // --primary-foreground
  secondary: string; // --secondary
  secondaryForeground: string; // --secondary-foreground
  accent: string; // --accent
  accentForeground: string; // --accent-foreground
  background: string; // --background
  foreground: string; // --foreground
  mutedForeground: string; // --muted-foreground
  gold: string; // --gold
  goldForeground: string; // --gold-foreground
  navy: string; // --navy
}

export interface ThemeConfig {
  orgType: OrgType;
  /** Bump on breaking token changes (migrations / caching). */
  version: number;
  tokens: {
    palette: { light: ThemePalette; dark: ThemePalette };
    fontFamily: BodyFontId;
    fontHeading: HeadingFontId;
    shape: ShapePreset;
  };
  layout: {
    heroStyle: HeroStyle;
    sections: ThemeSection[];
  };
}

/**
 * A selectable token preset (palette + fonts + shape) for the theme editor.
 * `layout` (optional) applies a default hero + section stack when the preset
 * is picked — corporate presets swap the homepage to the corporate blocks.
 */
export interface ThemePreset {
  id: string;
  label: LocalizedText;
  orgType: OrgType;
  tokens: ThemeConfig["tokens"];
  layout?: {
    heroStyle: HeroStyle;
    sections: ThemeSection[];
  };
}

/**
 * Persisted, admin-editable site configuration ("site config") — the
 * `site_config` JSONB column of the webconfig row (see
 * `src/db/schema/settings.ts`). Mirrors the content keys of `SITE_CONFIG` in
 * `src/lib/config.ts` (minus the non-editable identity/env fields `egpId`
 * and `isDemoMode`, which stay table columns / env flags). Consumed through
 * `getSiteConfig()` in data-service.ts, which merges DB overrides over the
 * `DEFAULT_SITE_CONFIG` baseline.
 */
export interface SiteConfig {
  name: string;
  /** Canonical site origin (metadata, sitemap, structured data). */
  siteUrl: string;
  orgName: LocalizedText;
  orgShort: LocalizedText;
  contact: {
    email: string;
    phone: string;
    address: LocalizedText;
    hours: LocalizedText;
  };
  externalLinks: {
    nacc: LocalizedText & { url: string };
    itas: LocalizedText & { url: string };
  };
  social: {
    facebook: { url: string };
    line: { url: string };
    youtube: { url: string };
    x: { url: string };
  };
  /** OpenStreetMap embed for the footer location map (no API key). */
  mapEmbedUrl: string;
}

/**
 * Site-wide web configuration ("webconfig") — the persisted settings row,
 * materialized by `src/db/schema/settings.ts` (a single fixed row; the
 * Community Edition is single-org — no org key). `theme` and `siteConfig`
 * are stored as JSONB columns typed with `ThemeConfig` / `SiteConfig`, so
 * this interface mirrors the table's config columns and maps 1:1 to a row
 * via Drizzle's `$type<…>()`.
 */
export interface WebConfig {
  /** Agency identifier in the national e-GP procurement system. */
  egpId: string;
  orgType: OrgType;
  /** Active theme document; `null` renders the globals.css defaults. */
  theme: ThemeConfig | null;
  /** Bumped on every editor publish (mirrors `ThemeConfig.version`). */
  themeVersion: number;
  /** ISO timestamp of the last publish (null = never published). */
  publishedAt: string | null;
  /** Admin-editable site config overrides; `null` → `DEFAULT_SITE_CONFIG`. */
  siteConfig: SiteConfig | null;
}

/* ==========================================================================
   Corporate homepage content (Theme Engine Phase 4 — mock, bilingual)
   ========================================================================== */

/** One entry of the corporate `features` section (icon keyed by id in the component). */
export interface CorporateFeature {
  id: string;
  title: LocalizedText;
  desc: LocalizedText;
}

/** One quote card of the corporate `testimonials` section. */
export interface CorporateTestimonial {
  id: string;
  quote: LocalizedText;
  author: LocalizedText;
  role: LocalizedText;
}

/** One tier of the corporate `pricing` section (price is a localized string). */
export interface PricingTier {
  id: string;
  name: LocalizedText;
  price: LocalizedText;
  description: LocalizedText;
  features: LocalizedText[];
  /** Highlighted "most popular" tier. */
  popular: boolean;
}

/** Mock content bundle for the corporate homepage sections (Phase 4). */
export interface CorporateContent {
  features: CorporateFeature[];
  testimonials: CorporateTestimonial[];
  pricing: PricingTier[];
}

/** A public e-service offered on the portal (LAO menu structure). */
export interface EService {
  id: string;
  /** URL slug, e.g. "tax-payment". */
  slug: string;
  /** External service code, e.g. "ES-01", "O28" (`e-services.md`). */
  code?: string;
  /** Icon key shown on cards and previews (e.g. a lucide icon name). */
  icon?: string;
  /** Direct URL to the real e-service system (required for ITA O28). */
  serviceUrl?: string;
  /** URL to the usage manual / guide page (required for ITA O28). */
  manualUrl?: string;
  /** Hide from public listing without deleting the row. */
  isActive?: boolean;
  /** Manual ordering within a category listing. */
  sortOrder?: number;
  title: LocalizedText;
  /** One-line summary used on cards and previews. */
  shortDesc: LocalizedText;
  /** Longer introduction shown on the detail page. */
  description: LocalizedText;
  category: EServiceCategory;
  status: EServiceStatus;
  /** Target audience, e.g. citizens or businesses. */
  audience: LocalizedText;
  fees: LocalizedText;
  processingTime: LocalizedText;
  prerequisites: LocalizedText[];
  steps: EServiceStep[];
  /** Documents the applicant should prepare. */
  documents: LocalizedText[];
  /** Supports national digital ID (ThaID) sign-in. */
  thaId: boolean;
}
