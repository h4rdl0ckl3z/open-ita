# DATA_SCHEMA.md — OpenITA Data Model & Mock Dataset Reference

A reference for the OpenITA Community Edition **domain types** (`src/types/open-ita.ts`), the **centralized mock dataset** (`src/data/mock-data.ts`) and the **database schema** (`src/db/`). This is the single source of truth for the shape of every content entity, the invariants that keep the portal consistent, how the mock data maps onto the types, and how the types map onto the Postgres tables.

Every interface in §2–§4 and §6 is **field-for-field the TypeScript in `src/types/open-ita.ts`**; every export table in §7 is **verified against `src/data/mock-data.ts`** (ids, counts, category/status distributions). Where a type is not mocked directly — because it is derived or persisted — the section says so explicitly. §9 contains the **ER diagram**: the persisted Postgres tables and how the domain entities map onto them.

> **Architecture rule:** UI components and pages **never import `src/data/mock-data.ts` directly**. All data access goes through `src/lib/data-service.ts`, which switches on `SITE_CONFIG.isDemoMode` between the mock dataset and future real DB queries. The accessor names cited below are the exported functions of `data-service.ts`.

---

## 1. Conventions used across all types

| Convention | Rule |
|---|---|
| **Bilingual text** | Every user-facing string is a `LocalizedText` (`{ th: string; en: string }`) — never a bare string. |
| **Dates** | `publishDate`, `deadline`, `jobMeta.deadline` are ISO strings `YYYY-MM-DD`. |
| **Fiscal years** | `ArchiveReport.fiscalYear` is a **Buddhist Era** year (e.g. `2569` = CE 2026). |
| **Files** | `fileUrl`/`fileSize` point at placeholder PDFs under `public/downloads/` in demo mode; keep them in sync with the mock records. |
| **Scores** | Transparency scores are `0–100` numbers. |
| **Mock ids** | Record ids follow stable prefixes: `doc-01…`, `news-01…`, `egp-01…`, `ita-2566…`, `es-01…` — routes and related-content lookups derive from them, so do not renumber existing records. |

---

## 2. Core content types

### 2.1 `LocalizedText` — bilingual string

```ts
export type LocalizedText = { th: string; en: string };
```

| Field | Type | Notes |
|---|---|---|
| `th` | `string` | Thai variant (canonical — used for cross-matching, e.g. category ↔ document mapping). |
| `en` | `string` | English variant. |

### 2.2 `ItaDocument` — a disclosed ITA document

```ts
export interface ItaDocument {
  id: string;            // "doc-01"
  itaCode: string;       // "O1" | "O14" | "O36" … — must be one of O1–O41
  title: LocalizedText;
  category: ItaCategory; // "policy" | "procurement" | "hr" | "budget"
  fileUrl: string;       // "/downloads/o1-structure.pdf"
  fileSize: string;      // "1.2 MB"
  publishDate: string;   // ISO YYYY-MM-DD
  downloadCount: number;
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | `string` | Unique record id (`doc-01`…`doc-41` in the mock). |
| `itaCode` | `string` | NACC indicator code — **one of O1–O41**. The mock holds exactly one document per code. |
| `title` | `LocalizedText` | Bilingual disclosure title. |
| `category` | `ItaCategory` | `"policy"` \| `"procurement"` \| `"hr"` \| `"budget"`. |
| `fileUrl` | `string` | Path to the disclosed PDF under `public/downloads/` in demo mode. |
| `fileSize` | `string` | Human-readable size, e.g. `"1.2 MB"`. |
| `publishDate` | `string` | ISO `YYYY-MM-DD`. |
| `downloadCount` | `number` | Non-negative integer; shown on list/detail pages. |

**Categories** (`ItaCategory`): `policy`, `procurement`, `hr`, `budget`.

**Mock:** `mockDocuments` (41) — §7.1. **Access:** `getDocuments()`, `getDocumentByCode()`, `getRelatedDocuments()`, `getRecentDocuments()`, `getCategoryCounts()`.

### 2.3 `ItaIndicator` — one ITA dashboard indicator (O1–O41)

```ts
export interface ItaIndicator {
  code: string;              // "O1" … "O41"
  title: LocalizedText;
  group: ItaGroup;           // "basic" | "procurement" | "hr" | "integrity"
  status: ItaStatus;         // "published" | "preparing" | "pending"
  score: number;             // 0–100 disclosure completeness
}
```

| Field | Type | Notes |
|---|---|---|
| `code` | `string` | Indicator code `O1`…`O41` — one per code in the mock. |
| `title` | `LocalizedText` | Bilingual indicator title. |
| `group` | `ItaGroup` | NACC band — see table below. |
| `status` | `ItaStatus` | `"published"` \| `"preparing"` \| `"pending"` — drives the dashboard status filter. |
| `score` | `number` | 0–100 disclosure-completeness score; drives progress bars. |

**Groups** (`ItaGroup`) mirror the NACC bands:

| Group | Indicator range | Name (th) |
|---|---|---|
| `basic` | O1–O9 | ข้อมูลพื้นฐาน |
| `procurement` | O10–O17 | การจัดซื้อจัดจ้าง |
| `hr` | O18–O26 | การบริหารทรัพยากรบุคคล |
| `integrity` | O27–O41 | การส่งเสริมความโปร่งใส / ต้านทุจริต |

**Mock:** `mockIndicators` (41, one per code) — §7.1. **Access:** `getIndicators()`.

### 2.4 `NewsItem` — news, announcements, job postings, events

```ts
export interface NewsItem {
  id: string;
  itaId?: string;             // optional ITA indicator code (O1–O41) this post is linked to
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;        // paragraphs separated by blank lines ("\n\n")
  category: LocalizedText;    // e.g. { th: "ประชาสัมพันธ์", en: "Public notice" }
  publishDate: string;        // ISO YYYY-MM-DD
  fileUrl?: string;           // optional attachment (e.g. job posting PDF)
  fileSize?: string;
  media?: {                   // rich media for event posts
    coverImage?: string;      // card thumbnail / article hero
    images?: string[];        // lightbox gallery on the detail page
    videoUrl?: string;        // self-hosted mp4/webm
    youtubeId?: string;       // YouTube embed
  };
  jobMeta?: {                 // present ⇒ this item is a job announcement
    department: LocalizedText;
    type: LocalizedText;      // e.g. "พนักงานจ้างตามภารกิจ"
    deadline: string;         // ISO YYYY-MM-DD
  };
  content?: ItaPostContent;   // bilingual Tiptap body + data-component checklist
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | `string` | Unique record id (`news-01`…`news-14` in the mock). |
| `itaId` | `string?` | Optional ITA indicator code (`O1`–`O41`) this post is linked to — persisted in the `posts.ita_id` column; lets a post stand in for an indicator's disclosure body. |
| `content` | `ItaPostContent?` | Optional bilingual Tiptap body (`{ th, en }` ProseMirror JSON) **plus the structured องค์ประกอบด้านข้อมูล checklist (`components`)** — composed in the `/[lang]/[itaId]` editor and persisted in `posts.content` per คู่มือการประเมิน. |
| `title` | `LocalizedText` | Bilingual headline. |
| `excerpt` | `LocalizedText` | One-line summary for list cards / homepage feed. |
| `body` | `LocalizedText` | Full article — **paragraphs separated by blank lines** (`\n\n`); the detail page splits on them and feeds `NewsArticle` JSON-LD. |
| `category` | `LocalizedText` | Free-form bilingual category (e.g. กิจกรรม/Events, ประชาสัมพันธ์/Public notice). `th` is the canonical key for filters and cross-links. |
| `publishDate` | `string` | ISO `YYYY-MM-DD`. |
| `fileUrl` | `string?` | Optional downloadable attachment (e.g. a job-posting PDF under `/downloads/`). |
| `fileSize` | `string?` | Human-readable size of the attachment. |
| `media` | `object?` | Present on rich-media event posts (§2.4.1). |
| `jobMeta` | `object?` | Present ⇒ this item **is a job announcement** (§2.4.2). |

**§2.4.1 `media` sub-object** — all fields optional; a plain text post needs none of them:

| Field | Type | Notes |
|---|---|---|
| `coverImage` | `string?` | Card thumbnail + article hero. Cover containers use `aspect-[3/2]`; real uploads are normalized to 1200×800 / 640×427 WebP via `scripts/process-covers.mjs`. |
| `images` | `string[]?` | Photo gallery rendered on the detail page (lightbox). |
| `videoUrl` | `string?` | Self-hosted mp4/webm rendered with a `<video>` player. |
| `youtubeId` | `string?` | YouTube video ID embedded on the detail page (lazy `youtube-nocookie` iframe). |

**§2.4.2 `jobMeta` sub-object** — marks the item as a job vacancy:

| Field | Type | Notes |
|---|---|---|
| `department` | `LocalizedText` | Hiring division (e.g. กองคลัง / Finance Division). |
| `type` | `LocalizedText` | Employment type (e.g. พนักงานจ้างตามภารกิจ). |
| `deadline` | `string` | ISO `YYYY-MM-DD` application deadline. |

**§2.4.3 `content` → `components` sub-object** — the structured องค์ประกอบด้านข้อมูล checklist for an ITA-linked post (authored in the `/[lang]/[itaId]` editor). The starter list per indicator comes from `src/lib/ita-data-components.ts` (manual ITA 2569 §6.5, OIT items o1–o26); staff may add custom entries.

| Field | Type | Notes |
|---|---|---|
| `code` | `string` | Stable key within the post (e.g. `o1` manual item, `<code>-topic`, or a `custom-…` slug). |
| `title` | `LocalizedText` | Bilingual component name (pre-filled from the manual template). |
| `status` | `ItaComponentStatus` | `pending` → `in_progress` → `ready` → `published`. |
| `fileUrls` | `string[]` | Evidence / attachment URLs (PDFs, published pages, e-GP links). |
| `notes` | `LocalizedText?` | Free-form notes (what was published, caveats). |

**Job openings are not a separate dataset** — the homepage jobs panel and `/news?category=ประชาสัมพันธ์` derive from `NewsItem`s that carry `jobMeta`, through `getJobOpenings()` in the data service.

**Rich-media events** live in the `กิจกรรม`/`Events` category and use `media`; photo albums are derived by `getGalleryAlbums()` into the `/gallery` page.

**Mock:** `mockNews` (14) — §7.1. **Access:** `getNews()`, `getNewsById()`, `getRelatedNews()` (shares a category, matched on the `th` label), `getJobOpenings()` (items with `jobMeta`), `getGalleryAlbums()` (items with `media`).

### 2.5 `ArchiveReport` — annual ITA assessment report

```ts
export interface ArchiveReport {
  id: string;            // "ita-2569"
  fiscalYear: number;    // Buddhist Era, e.g. 2569
  title: LocalizedText;
  fileUrl: string;
  fileSize: string;
  publishDate: string;   // ISO YYYY-MM-DD
  score: number;         // 0–100
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | `string` | Unique id (`ita-2566`…`ita-2569` in the mock). |
| `fiscalYear` | `number` | **Buddhist Era** fiscal year (2569 = CE 2026); drives the `/ita-reports` `?year=` filter. |
| `title` | `LocalizedText` | Bilingual report title. |
| `fileUrl` / `fileSize` | `string` | Placeholder PDF under `/downloads/` + human-readable size. |
| `publishDate` | `string` | ISO `YYYY-MM-DD`. |
| `score` | `number` | 0–100 transparency score for that year. |

**Mock:** `mockArchiveReports` (4) — §7.1. **Access:** `getArchiveReports()`.

### 2.6 `OrgStats` — homepage stats band

```ts
export interface OrgStats {
  indicatorsTotal: number;    // 41
  documentsTotal: number;     // 41
  downloadsTotal: number;     // 12480
  transparencyScore: number;  // 0–100, latest ITA score
}
```

| Field | Type | Notes |
|---|---|---|
| `indicatorsTotal` | `number` | Dashboard indicator count — must stay `41` (= length of `mockIndicators`). |
| `documentsTotal` | `number` | Disclosed-document count — must stay `41` (= length of `mockDocuments`). |
| `downloadsTotal` | `number` | Cumulative download counter (display only). |
| `transparencyScore` | `number` | Latest ITA score — must match the newest `ArchiveReport.score` (86.4). |

**Mock:** `mockStats` — §7.1. **Access:** `getOrgStats()`.

### 2.7 `ProcurementNotice` — e-GP announcement

```ts
export interface ProcurementNotice {
  id: string;
  title: LocalizedText;
  refNo: LocalizedText;        // e.g. { th: "ประกาศเลขที่ ฉ. 12/2569", en: "Notice No. 12/2026" }
  method: LocalizedText;       // e.g. "ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)"
  department: LocalizedText;   // e.g. "กองช่าง"
  budget: LocalizedText;       // e.g. { th: "5,800,000 บาท", en: "THB 5,800,000" }
  description: LocalizedText;  // longer intro for the detail page
  publishDate: string;         // ISO YYYY-MM-DD
  deadline?: string;           // ISO YYYY-MM-DD, optional
  fileUrl: string;
  fileSize: string;
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | `string` | Unique id (`egp-01`…`egp-04` in the mock). |
| `title` | `LocalizedText` | Bilingual notice title. |
| `refNo` | `LocalizedText` | Announcement reference number. |
| `method` | `LocalizedText` | Procurement method (e-bidding / quotation / specific). |
| `department` | `LocalizedText` | Owning division. |
| `budget` | `LocalizedText` | Approved budget (localized currency string). |
| `description` | `LocalizedText` | Longer intro shown on the `/e-gp/[id]` detail page. |
| `publishDate` | `string` | ISO `YYYY-MM-DD`. |
| `deadline` | `string?` | ISO bid-submission deadline (optional). |
| `fileUrl` / `fileSize` | `string` | Placeholder PDF under `/downloads/` + human-readable size. |

**Mock:** `mockProcurementNotices` (4) — §7.1. **Access:** `getProcurementNotices()`, `getProcurementNoticeById()`, `getRelatedProcurementNotices()`.

### 2.8 `JobOpening` — defined but not mocked directly

```ts
export interface JobOpening {
  id: string;
  title: LocalizedText;
  department: LocalizedText;
  type: LocalizedText;         // e.g. "พนักงานจ้างตามภารกิจ"
  publishDate: string;         // ISO YYYY-MM-DD
  deadline: string;            // ISO YYYY-MM-DD
  fileUrl?: string;
  fileSize?: string;
}
```

`JobOpening` is a convenience type for the homepage jobs panel. **There is no `mockJobOpenings` export** — the data service derives job openings from `NewsItem`s with `jobMeta` (`getJobOpenings()`, which maps `jobMeta.department`/`type`/`deadline` onto the flat shape above).

---

## 3. e-Services module

### 3.1 `EServiceStep` — one step of a service guide

```ts
export interface EServiceStep {
  title: LocalizedText;
  desc: LocalizedText;
}
```

| Field | Type | Notes |
|---|---|---|
| `title` | `LocalizedText` | Step heading. |
| `desc` | `LocalizedText` | Step instructions. |

### 3.2 `EService` — one LAO e-service

```ts
export interface EService {
  id: string;                 // "es-01"
  slug: string;               // URL slug, e.g. "tax-payment"
  title: LocalizedText;
  shortDesc: LocalizedText;   // card / preview summary
  description: LocalizedText; // detail-page introduction
  category: EServiceCategory; // "citizen" | "business" | "tracking"
  status: EServiceStatus;     // "online" | "inperson" | "hybrid" — drives the badge
  audience: LocalizedText;
  fees: LocalizedText;
  processingTime: LocalizedText;
  prerequisites: LocalizedText[];
  steps: EServiceStep[];      // { title, desc }
  documents: LocalizedText[];
  thaId: boolean;             // supports ThaID national digital-ID sign-in
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | `string` | Unique id (`es-01`…`es-09` in the mock). |
| `slug` | `string` | URL slug (`tax-payment`, `requests-complaints`, …) — must be unique and stable; drives `/eservices/[slug]`. |
| `title` / `shortDesc` / `description` | `LocalizedText` | Name, card summary, and detail-page intro. |
| `category` | `EServiceCategory` | `"citizen"` (Citizen Services) \| `"business"` (Business Services) \| `"tracking"` (Tracking & Support) — LAO menu groups. |
| `status` | `EServiceStatus` | `"online"` \| `"inperson"` \| `"hybrid"` — drives the status badge. |
| `audience` | `LocalizedText` | Target audience. |
| `fees` / `processingTime` | `LocalizedText` | Fee note and expected turnaround. |
| `prerequisites` | `LocalizedText[]` | Requirements before applying. |
| `steps` | `EServiceStep[]` | Ordered guidance steps. |
| `documents` | `LocalizedText[]` | Documents the applicant should prepare (`"—"` when none). |
| `thaId` | `boolean` | Supports ThaID national digital-ID sign-in (renders the `ThaIdButton`). |

**Categories** (`EServiceCategory`): `citizen` (Citizen Services), `business` (Business Services), `tracking` (Tracking & Support). **Statuses** (`EServiceStatus`): `online` / `inperson` / `hybrid`.

**Mock:** `mockEServices` (9) — §7.1. **Access:** `getEServices()`, `getEServiceBySlug()`, `getRelatedEServices()`, `getEServiceCategoryCounts()`.

---

## 4. Theme Engine

Stored as JSON (mock object in demo mode, JSONB columns in production). Rendered to CSS variables by `src/lib/theme-engine.ts`; see `THEME_ENGINE.md` for the full design.

### 4.1 Enums

| Type | Values |
|---|---|
| `OrgType` | `"government"` \| `"corporate"` |
| `HeroStyle` | `"gov-slider"` \| `"search-centric"` \| `"executive-split"` |
| `ShapePreset` | `"sharp"` \| `"rounded"` |
| `BodyFontId` | `"noto-sans"` \| `"sarabun"` \| `"kanit"` \| `"prompt"` |
| `HeadingFontId` | `"noto-serif"` \| `"sarabun"` \| `"kanit"` \| `"prompt"` |
| `SectionType` | gov: `stats`, `e-service-grid`, `news-feed`, `announcements`, `open-data`, `gov-ita` · corporate: `features`, `testimonials`, `pricing`, `contact-map` |

### 4.2 `ThemeSection` — one homepage block entry

```ts
export interface ThemeSection {
  id: string;           // e.g. "sec-1"
  type: SectionType;    // one of the §4.1 SectionType values
  visible: boolean;     // toggle the block on/off
  order: number;        // 1-based render order within the stack
}
```

### 4.3 `ThemePalette` — design-token color set

Color values are valid CSS colors (hex or `oklch(...)`), injected as CSS custom properties on `html`; keys map to the design tokens in `globals.css`. Remaining tokens (card, popover, sidebar, chart, ring, border…) keep their globals.css defaults.

| Key | globals.css token |
|---|---|
| `primary` / `primaryForeground` | `--primary` / `--primary-foreground` |
| `secondary` / `secondaryForeground` | `--secondary` / `--secondary-foreground` |
| `accent` / `accentForeground` | `--accent` / `--accent-foreground` |
| `background` / `foreground` | `--background` / `--foreground` |
| `mutedForeground` | `--muted-foreground` |
| `gold` / `goldForeground` | `--gold` / `--gold-foreground` |
| `navy` | `--navy` |

### 4.4 `ThemeConfig` — the active theme document

```ts
export interface ThemeConfig {
  orgType: OrgType;
  version: number;           // bump on breaking token changes
  tokens: {
    palette: { light: ThemePalette; dark: ThemePalette };
    fontFamily: BodyFontId;
    fontHeading: HeadingFontId;
    shape: ShapePreset;
  };
  layout: {
    heroStyle: HeroStyle;
    sections: ThemeSection[];  // ordered + toggleable homepage blocks
  };
}
```

| Field | Type | Notes |
|---|---|---|
| `orgType` | `OrgType` | `"government"` \| `"corporate"` — drives which presets/sections are relevant. |
| `version` | `number` | Bumped on breaking token changes (migrations / caching). |
| `tokens.palette` | `{ light, dark }` | Both variants required; each a `ThemePalette` (§4.3). |
| `tokens.fontFamily` / `tokens.fontHeading` | `BodyFontId` / `HeadingFontId` | Body and heading font families. |
| `tokens.shape` | `ShapePreset` | Corner-radius mood. |
| `layout.heroStyle` | `HeroStyle` | First-fold template. |
| `layout.sections` | `ThemeSection[]` | Ordered homepage section stack. |

### 4.5 `ThemePreset` — selectable token preset

```ts
export interface ThemePreset {
  id: string;
  label: LocalizedText;
  orgType: OrgType;
  tokens: ThemeConfig["tokens"];
  layout?: { heroStyle: HeroStyle; sections: ThemeSection[] }; // corporate presets swap the homepage
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | `string` | Preset id (`gov-royal`, `corp-indigo`, `hc-yellow-black`, …). |
| `label` | `LocalizedText` | Bilingual name shown in the theme editor. |
| `orgType` | `OrgType` | Preset target organisation type. |
| `tokens` | `ThemeConfig["tokens"]` | Same shape as `ThemeConfig.tokens`. |
| `layout` | `object?` | Optional default hero + section stack — corporate presets carry it so picking one swaps the homepage to the corporate blocks. |

### 4.6 `WebConfig` — persisted settings row

`WebConfig` mirrors the single `web_config` table row (`src/db/schema/settings.ts`; fixed id — single-org, no org key):

```ts
export interface WebConfig {
  egpId: string;                        // agency id in the national e-GP system
  orgType: OrgType;
  theme: ThemeConfig | null;            // active theme; null → globals.css defaults
  themeVersion: number;                 // bumped on every publish (mirrors ThemeConfig.version)
  publishedAt: string | null;           // ISO timestamp of last publish (null = never)
  siteConfig: SiteConfig | null;        // admin-editable overrides; null → DEFAULT_SITE_CONFIG
}
```

**Access:** `getWebConfig()`, `getOrgTheme()`, `publishTheme()`, `publishSiteConfig()` (data-service / admin-gated server actions).

### 4.7 `SiteConfig` — admin-editable site settings

```ts
export interface SiteConfig {
  name: string;          // site name
  siteUrl: string;       // canonical origin
  orgName: LocalizedText;
  orgShort: LocalizedText;
  contact: { email: string; phone: string; address: LocalizedText; hours: LocalizedText };
  externalLinks: { nacc: LocalizedText & { url: string }; itas: LocalizedText & { url: string } };
  social: { facebook: { url: string }; line: { url: string }; youtube: { url: string }; x: { url: string } };
  mapEmbedUrl: string;   // OpenStreetMap embed (no API key)
}
```

Consumed via `getSiteConfig()` (data-service), which deep-merges DB overrides over `DEFAULT_SITE_CONFIG` (in `src/lib/config.ts`). The row that persists both `theme` and `siteConfig` is documented in §5.1.

---

## 5. Database schema (`src/db/`)

Production storage is **PostgreSQL 16+ via Drizzle ORM (postgres.js)**. The connection is **lazy** — `src/db/index.ts` never opens a socket at import time, so the static build and demo mode can import it safely; every caller guards on `process.env.DATABASE_URL` before calling `getDb()` (the data service does; Better Auth falls back to the in-memory adapter; `npm run db:seed` requires a database by design).

Three schema modules:

- `src/db/schema/settings.ts` — the **`web_config`** row (theme engine + site settings; the `WebConfig` type in §4.6 maps to it).
- `src/db/schema/auth-schema.ts` — the **Better Auth** tables (`users`, `sessions`, `accounts`, `verifications`; `src/lib/auth.ts` wires them via `drizzleAdapter` when `DATABASE_URL` is set, `memoryAdapter` otherwise).
- `src/db/schema/content.ts` — the **content tables** (`ita_documents`, `ita_indicators`, `posts`, `procurement_notices`, `archive_reports`, `e_services`, `corporate_content`) — the production target for the §2/§3/§6 domain entities, seeded from the mock dataset (§5.4).

JSONB columns are typed with Drizzle's `$type<…>()` so a row maps 1:1 to the domain types (`ThemeConfig`, `SiteConfig`, `OrgType`, `LocalizedText`, `NewsItem.media`, …) and the JSON documents can evolve without migrations. Enums (`category`, `group`, `status`, …) are text columns with inline CHECK constraints (not PG enum types), so adding a value later is a plain column-constraint change.

### 5.1 `web_config` — single fixed row (single-org)

**One row, keyed `id = 'default'`** (`WEB_CONFIG_ID` in `src/lib/config.ts`) — the Community Edition is single-org by design with **no org key** (THEME_ENGINE.md §11). Every theme / site-config read and write targets this row.

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | fixed `'default'` — no org key |
| `egp_id` | `text` NOT NULL | agency id in the national e-GP system; unique index `web_config_egp_id_idx` |
| `org_type` | `text` NOT NULL, default `'government'` | `OrgType` union (`government` \| `corporate`) |
| `theme` | `jsonb` | active `ThemeConfig`; `NULL` → globals.css defaults |
| `site_config` | `jsonb` | `SiteConfig` overrides; `NULL` → `DEFAULT_SITE_CONFIG` |
| `theme_version` | `integer` NOT NULL, default `0` | bumped on every publish (mirrors `ThemeConfig.version`) |
| `published_at` | `timestamptz` | last publish timestamp; `NULL` = never published |
| `created_at` / `updated_at` | `timestamp` | audit; `updated_at` auto-updates |

**Access (data-service only):** `getWebConfig()` / `getOrgTheme()` / `getSiteConfig()` read it DB-first when `DATABASE_URL` is set (demo/override-file fallback otherwise); `publishTheme()` / `publishSiteConfig()` upsert it behind the admin-gated server actions.

### 5.2 Better Auth tables (`users` / `sessions` / `accounts` / `verifications`)

Standard Better Auth email/password schema — ids are `uuid` via `pg_catalog.gen_random_uuid()`; `users` is the account root and `sessions` + `accounts` cascade-delete with it.

**`users`** — the admin/account table; `role` carries `'admin'` for the admin tooling guard (`getAdminSession` in `src/lib/auth-guard.ts`).

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` PK | `gen_random_uuid()` |
| `name` | `text` NOT NULL | |
| `email` | `text` NOT NULL, unique | |
| `email_verified` | `boolean` NOT NULL, default `false` | the seeded admin is forced `true` |
| `image` | `text` | avatar URL |
| `username` | `text`, unique | username plugin |
| `display_username` | `text` | |
| `role` | `text` | `'admin'` gates the admin surfaces |
| `banned` / `ban_reason` / `ban_expires` | `boolean` / `text` / `timestamp` | admin plugin |
| `created_at` / `updated_at` | `timestamp` | |

**`sessions`** — `id` uuid PK, `expires_at` NOT NULL, `token` text NOT NULL unique, `ip_address` / `user_agent`, `user_id` FK → `users.id` ON DELETE CASCADE (index `sessions_userId_idx`), `impersonated_by` (admin plugin).

**`accounts`** — `id` uuid PK, `account_id` + `provider_id` NOT NULL, `user_id` FK → `users.id` ON DELETE CASCADE (index `accounts_userId_idx`), `access_token` / `refresh_token` / `id_token` (+ expiry timestamps), `scope`, `password` (hashed credential — email/password sign-in), `created_at` / `updated_at`.

**`verifications`** — `id` uuid PK, `identifier` NOT NULL, `value` NOT NULL, `expires_at` NOT NULL, `created_at` / `updated_at`; index `verifications_identifier_idx`. Used for email-verification / password-reset tokens.

**Relationships:** `users` 1—N `sessions` and `accounts` (ON DELETE CASCADE); `sessions` and `accounts` N—1 back to `users`.

### 5.3 Migrations (`drizzle/`)

Generated with `npm run db:generate` (`drizzle-kit generate`), applied with `npm run db:migrate` (`drizzle-kit migrate`); snapshots live in `drizzle/meta/`.

| Migration | Contents |
|---|---|
| `0000` | Initial: auth tables + `web_config` (originally PK `organization_id`) |
| `0001` | `web_config` gains the `site_config` jsonb column |
| `0002` | **Remove the org key** — `web_config` PK becomes the fixed `id = 'default'`, `organization_id` dropped (single-org decision, THEME_ENGINE.md §11) |
| `0003` | **Content tables** — `ita_documents`, `ita_indicators`, `news_items`, `procurement_notices`, `archive_reports`, `e_services`, `corporate_content` (JSONB localized/structured fields, unique `ita_code`/`slug`/`fiscal_year`, category/date indexes) |
| `0007` | **Rename `news_items` → `posts`** + add nullable `ita_id` (O-code link), rename the publish-date index to `posts_publish_date_idx` |
| `0008` | **Drop the `content` column from `ita_documents`** — the Tiptap post body moved to the `posts` table (`posts.ita_id` links a post to its indicator) |
| `0009` | **Add `posts.content`** — nullable bilingual Tiptap body (JSONB) for the linked ITA indicator, authored in the `/[lang]/[itaId]` editor (`saveItaPostContent` → `publishItaPost`). The same JSONB field also carries the structured `components` checklist (status/URLs/notes) — no schema change needed for that addition |

### 5.4 Seed (`npm run db:seed`)

`src/db/seed/index.ts` — idempotent (re-running upserts / skips):

- **`seedWebConfig()`** — upserts the single `web_config` row: `theme` from `mockTheme`, `site_config` from `DEFAULT_SITE_CONFIG`, `egp_id` from `SITE_CONFIG.egpId`.
- **`seedAdmin()`** — creates the admin account via the admin plugin's `auth.api.createUser` using `ADMIN_EMAIL` / `ADMIN_PASSWORD` (defaults `admin@thungsuk.go.th` / `admin1234`, see `.env.example`), then forces `role = 'admin'` + `email_verified = true`. An existing account with the same email is left untouched — re-running never resets the password.
- **`seedContent()`** — seeds the seven content tables from the mock dataset (`mockDocuments` → `ita_documents`, `mockIndicators` → `ita_indicators`, `mockNews` → `posts`, `mockProcurementNotices` → `procurement_notices`, `mockArchiveReports` → `archive_reports`, `mockEServices` → `e_services`, `mockCorporateContent` → the single `corporate_content` row). Every insert is `onConflictDoNothing()` keyed on the natural PK, so existing rows — including production edits — are never overwritten. The one exception: **ITA-linked posts** (`posts.ita_id` set) are upserted with `content` refreshed from the mock dataset (`ON CONFLICT DO UPDATE SET content = excluded.content`), so re-running the seed backfills / refreshes the disclosure body and the `components` checklist whenever the mock evolves (e.g. posts seeded before `content.components` existed). Non-ITA posts keep the insert-or-skip contract.

---

## 6. Corporate homepage content (Phase 4)

| Type | Shape |
|---|---|
| `CorporateFeature` | `{ id, title: LocalizedText, desc: LocalizedText }` — icon keyed by `id` in the section component |
| `CorporateTestimonial` | `{ id, quote, author, role }` (all `LocalizedText`) |
| `PricingTier` | `{ id, name, price, description, features: LocalizedText[], popular: boolean }` — `price` is a localized string; `popular` marks the highlighted tier |
| `CorporateContent` | `{ features: CorporateFeature[]; testimonials: CorporateTestimonial[]; pricing: PricingTier[] }` |

**Mock:** `mockCorporateContent` (6 features + 3 testimonials + 3 pricing tiers) — §7.1. **Access:** `getCorporateContent()`.

---

## 7. Mock dataset (`src/data/mock-data.ts`)

All exports and their current contents (verified against the source). A machine-readable JSON Schema (`mock-data.schema.json`, draft-07) encodes the record shapes, and `scripts/validate-mock-data.mjs` (`npm run validate:data`, wired into CI) enforces the cross-array invariants from §8 — keep all three (doc, schema, validator) in sync when editing the dataset.

### 7.1 Export inventory

| Export | Type | Count | IDs | Distribution / notes | Access via |
|---|---|---|---|---|---|
| `mockDocuments` | `ItaDocument[]` | **41** | `doc-01`…`doc-41` | Covers **every O-code O1–O41**, one document each. Categories: `policy` 20, `hr` 11, `procurement` 8, `budget` 2 | `getDocuments()`, `getDocumentByCode()`, `getRelatedDocuments()`, `getRecentDocuments()`, `getCategoryCounts()` |
| `mockIndicators` | `ItaIndicator[]` | **41** | `O1`…`O41` | One per code, same O-coverage as `mockDocuments`. Groups: `basic` O1–O9, `procurement` O10–O17, `hr` O18–O26, `integrity` O27–O41. Statuses: `published` 36, `preparing` 4 (O13, O17, O24, O41), `pending` 1 (O26) | `getIndicators()` |
| `mockNews` | `NewsItem[]` | 14 | `news-01`…`news-14` | Categories: `กิจกรรม` (Events) 7, `ประชาสัมพันธ์` (Public notice) 5, `ประกาศ` (Announcement) 1, `จัดซื้อจัดจ้าง` (Procurement) 1. 4 items are job postings (`news-06`…`news-09`, carry `jobMeta` + `job-*.pdf`); 7 items carry `media` (`news-04`, `news-05`, `news-10`–`news-14`) | `getNews()`, `getNewsById()`, `getRelatedNews()`, `getJobOpenings()`, `getGalleryAlbums()` |
| `mockProcurementNotices` | `ProcurementNotice[]` | 4 | `egp-01`…`egp-04` | All carry `deadline` + a placeholder PDF under `/downloads/` | `getProcurementNotices()`, `getProcurementNoticeById()`, `getRelatedProcurementNotices()` |
| `mockArchiveReports` | `ArchiveReport[]` | 4 | `ita-2566`…`ita-2569` | Buddhist Era fiscal years, newest first: scores 86.4 (2569), 81.2 (2568), 78.5 (2567), 74.0 (2566) | `getArchiveReports()` |
| `mockStats` | `OrgStats` | — | — | `indicatorsTotal: 41`, `documentsTotal: 41`, `downloadsTotal: 12480`, `transparencyScore: 86.4` (matches the newest report) | `getOrgStats()` |
| `mockEServices` | `EService[]` | 9 | `es-01`…`es-09` | Categories: `citizen` 4 (`es-01`–`es-04`), `business` 2 (`es-05`–`es-06`), `tracking` 3 (`es-07`–`es-09`). Statuses: `online` 6, `hybrid` 2, `inperson` 1. `thaId: true` on all but `es-09` | `getEServices()`, `getEServiceBySlug()`, `getRelatedEServices()`, `getEServiceCategoryCounts()` |
| `mockTheme` | `ThemeConfig` | — | — | Default government theme: `gov-slider` hero, `rounded` shape, noto fonts, `version: 1`, sections `stats` → `e-service-grid` → `announcements` → `open-data` → `gov-ita` | `getOrgTheme()` |
| `mockThemePresets` | `ThemePreset[]` | 6 | `gov-royal`, `gov-forest`, `corp-indigo`, `corp-emerald`, `hc-yellow-black`, `hc-white-black` | 2 government + 2 corporate + 2 high-contrast; the corporate presets carry a `layout` (swap the homepage to the corporate stack) | `getThemePresets()` |
| `mockCorporateContent` | `CorporateContent` | 6 + 3 + 3 | `feat-*` ×6, `testimonial-*` ×3, `tier-*` ×3 | 6 features, 3 testimonials, 3 pricing tiers (`tier-business` is `popular`) | `getCorporateContent()` |

### 7.2 Example records

```ts
// mockDocuments entry (doc-01)
{
  id: "doc-01",
  itaCode: "O1",
  title: { th: "โครงสร้างองค์กร", en: "Organizational Structure" },
  category: "policy",
  fileUrl: "/downloads/o1-structure.pdf",
  fileSize: "1.2 MB",
  publishDate: "2026-06-30",
  downloadCount: 184,
}

// mockIndicators entry (O33)
{ code: "O33", title: { th: "รายงานผลการประเมินคุณธรรมและความโปร่งใส", en: "ITA assessment report" }, group: "integrity", status: "published", score: 92 }

// mockNews job posting (news-06 — category ประชาสัมพันธ์, carries jobMeta + attachment)
{
  id: "news-06",
  title: { th: "ประกาศรับสมัครงาน นักวิชาการเงินและบัญชีปฏิบัติการ", en: "Job announcement: Accountant (professional level)" },
  category: { th: "ประชาสัมพันธ์", en: "Public notice" },
  publishDate: "2026-08-05",
  fileUrl: "/downloads/job-accountant.pdf",
  fileSize: "480 KB",
  jobMeta: {
    department: { th: "กองคลัง", en: "Finance Division" },
    type: { th: "พนักงานจ้างตามภารกิจ", en: "Mission-based contract employee" },
    deadline: "2026-08-28",
  },
}

// mockNews event entry (news-10 — category กิจกรรม, carries media)
{
  id: "news-10",
  category: { th: "กิจกรรม", en: "Events" },
  publishDate: "2026-08-08",
  media: {
    coverImage: "/images/event-sports-1.svg",
    images: ["/images/event-sports-1.svg", "/images/event-sports-2.svg", "/images/event-sports-3.svg"],
    youtubeId: "aqz-KE-bpKQ",
  },
}

// mockEServices entry (es-01)
{
  id: "es-01",
  slug: "tax-payment",
  title: { th: "ชำระภาษีท้องถิ่นออนไลน์", en: "Pay local taxes online" },
  category: "citizen",
  status: "online",
  fees: { th: "ตามอัตราภาษีที่กฎหมายกำหนด", en: "As prescribed by law" },
  // … audience, processingTime, prerequisites, steps, documents, thaId: true
}
```

### 7.3 Cross-array consistency notes

- **`mockDocuments` and `mockIndicators` share the same O-code set** (O1–O41, one entry each) — the `/ita` list, homepage dashboard counts, `getCategoryCounts`, the sitemap and the SSG detail pages derive from both arrays.
- **`mockStats.transparencyScore` (86.4) equals `mockArchiveReports[0]` (ita-2569) score** — keep them in sync when adding a new fiscal year.
- **Job postings are `mockNews` items** (`jobMeta` present, category `ประชาสัมพันธ์`/`Public notice`), never a separate array.
- **`mockThemePresets` reuses `mockTheme.tokens`** for the `gov-royal` preset; the corporate presets (`corp-indigo`, `corp-emerald`) share the `CORPORATE_HOME_LAYOUT` section stack.

---

## 8. Invariants & maintenance rules

When editing `mock-data.ts`, keep every rule below — the list pages, dashboard counts, sitemap and SSG detail pages all derive from these arrays.

1. **Full O1–O41 coverage, twice.** `mockIndicators` **and** `mockDocuments` must each contain **all 41 indicators** — one `ItaIndicator` and one `ItaDocument` per code. Adding/removing an O-code in one array without the other breaks `/ita`, the homepage dashboard counts, `getCategoryCounts`, the sitemap and the SSG detail pages.
2. **Placeholder PDFs.** Every `fileUrl` in `mockDocuments`, `mockProcurementNotices`, `mockArchiveReports` and news `jobMeta` attachments must have a matching file under `public/downloads/` (copy an existing one for a new code).
3. **Stats consistency.** `mockStats.documentsTotal` and `indicatorsTotal` stay `41`; `transparencyScore` matches the latest `ArchiveReport` score (86.4).
4. **Job openings derive from news.** Keep `job-*.pdf` placeholders in sync with the `ประชาสัมพันธ์`/`Public notice` news items that carry `jobMeta`; `getJobOpenings()` reads from those items, not a separate dataset.
5. **e-GP notices** ↔ their PDFs under `public/downloads/` must stay in sync; the homepage announcements band links into `/e-gp`.
6. **e-Services:** keep at least one service per category so no LAO menu group renders empty.
7. **Theme:** keep `mockTheme` consistent with `SITE_CONFIG` (single org); `getOrgTheme()` prefers `theme-override.json` (written by the admin theme editor) over `mockTheme`.
8. **Access only through the data service** — never import `mock-data.ts` into UI components or pages, and never bypass `SITE_CONFIG.isDemoMode`.

---

## 9. ER diagram — persisted tables & domain entities

Two views of the same model. §9.1 shows the **persisted tables** (Postgres 16 via Drizzle — `src/db/schema/auth-schema.ts` + `settings.ts` + `governance.ts`, plus the workflow columns on `ita_documents` in `content.ts`); §9.2 shows the **domain content entities** from `src/types/open-ita.ts` that are now also tables (`src/db/schema/content.ts`, migration `0003`). JSONB columns bridge the two views: `web_config.theme` / `web_config.site_config` persist the `ThemeConfig` / `SiteConfig` documents, and the content tables persist the §2/§3/§6 entities as typed JSONB rows. The **governance tables** (`departments`, `ita_document_versions`, `audit_logs` — plan: docs/en/ita-indicators-plan.md §8) back the ITA document workflow: department-scoped ownership, the review/approval lifecycle, revision history and the audit trail.

### 9.1 Persisted tables (Postgres)

![ER diagram — persisted tables (Postgres)](docs/diagrams/er-persisted.png)

<sup>Mermaid source: [`docs/diagrams/er-persisted.mmd`](docs/diagrams/er-persisted.mmd) — re-render (SVG also generated) with `npm run diagrams`.</sup>

**Indexes & constraints** (besides the PKs above): `sessions.token` unique, `sessions_userId_idx` on `user_id`, `accounts_userId_idx` on `user_id`, `verifications_identifier_idx` on `identifier`, `users.email` unique, `users.username` unique, `web_config_egp_id_idx` on `egp_id`, `ita_documents.ita_code` unique, `ita_documents_category_idx`, `ita_documents_status_idx`, `ita_documents_department_idx`, `ita_documents_code_year_idx`, `ita_indicators_group_idx`, `posts_publish_date_idx`, `procurement_notices_publish_date_idx`, `archive_reports_fiscal_year_idx` unique, `e_services.slug` unique, `e_services_category_idx`, `departments.code` unique (`departments_code_idx`), `ita_document_versions_document_idx`, `ita_document_versions_uploaded_by_idx`, `audit_logs_user_idx`, `audit_logs_action_idx`, `audit_logs_document_idx`, `audit_logs_created_at_idx`. `web_config` and `corporate_content` are **singleton rows** (`id = 'default'`, §5.1) with no foreign keys — their content is JSONB, so nothing else references them; the content tables carry no FKs either (cross-links are conceptual, implemented in `data-service.ts`). The **workflow FKs** (`ita_documents.department_id / created_by_id / approved_by_id`, `ita_document_versions.document_id / uploaded_by_id`, `audit_logs.user_id / department_id / document_id`, `users.department_id`) are real foreign keys with `ON DELETE SET NULL` (RESTRICT for `uploaded_by_id`, CASCADE for version history) so the audit trail survives row deletion.

### 9.2 Domain content entities (tables + derived views)

![ER diagram — domain content entities](docs/diagrams/er-content.png)

<sup>Mermaid source: [`docs/diagrams/er-content.mmd`](docs/diagrams/er-content.mmd) — re-render (SVG also generated) with `npm run diagrams`.</sup>

**Cardinality notes.** The `ItaDocument` ↔ `ItaIndicator` pair is **1:1 by O-code** — both arrays cover O1–O41 exactly once, which is what keeps `/ita`, the dashboard counts and the sitemap consistent. `JobOpening` and `GalleryAlbum` are **derived views** (zero-or-one per source `NewsItem`), not stored rows. `OrgStats` is a singleton whose `transparencyScore` mirrors the newest `ArchiveReport`. The `NewsItem` ↔ `ItaDocument` line is a conceptual cross-link implemented by the category-mapping table in `data-service.ts` (`getRelatedNewsForDocument()` / `getRelatedDocumentsForNews()`), not a foreign key.

### 9.3 Persistence status

| Domain type (`open-ita.ts`) | Mock export (§7) | Persisted today | Production target |
|---|---|---|---|
| `WebConfig` | — (row shape) | `web_config` table | `web_config` table |
| `ThemeConfig` | `mockTheme` | JSONB `web_config.theme` | JSONB `web_config.theme` |
| `SiteConfig` | — (via `DEFAULT_SITE_CONFIG`) | JSONB `web_config.site_config` | JSONB `web_config.site_config` |
| `ThemePreset` | `mockThemePresets` (6) | — (mock/static) | static preset registry |
| `ItaDocument` | `mockDocuments` (41) | `ita_documents` table (seeded) | `ita_documents` table |
| `ItaIndicator` | `mockIndicators` (41) | `ita_indicators` table (seeded) | `ita_indicators` table |
| `NewsItem` | `mockNews` (14) | `posts` table (seeded) | `posts` table |
| `JobOpening` | — (derived from `NewsItem.jobMeta`) | — | derived view |
| `ArchiveReport` | `mockArchiveReports` (4) | `archive_reports` table (seeded) | `archive_reports` table |
| `OrgStats` | `mockStats` | — (derived counts) | derived view |
| `ProcurementNotice` | `mockProcurementNotices` (4) | `procurement_notices` table (seeded) | `procurement_notices` table |
| `EService` | `mockEServices` (9) | `e_services` table (seeded) | `e_services` table |
| `CorporateContent` | `mockCorporateContent` (6+3+3) | `corporate_content` table (seeded) | `corporate_content` table |
| `Department` | — (seeded: 4 divisions) | `departments` table (seeded) | `departments` table |
| `ItaDocumentVersion` | — | `ita_document_versions` table | `ita_document_versions` table |
| `AuditLog` | — | `audit_logs` table | `audit_logs` table |

**Data-service wiring (DB-first):** with `DATABASE_URL` set, the content accessors (`getDocuments()`, `getIndicators()`, `getNews()`, `getProcurementNotices()`, `getArchiveReports()`, `getEServices()`, `getCorporateContent()`, `getOrgStats()`) query these tables and only fall back to the mock dataset when the table is empty (demo mode) or no DB is configured. Run `npm run db:migrate` (applies migration `0003`) then `npm run db:seed` to populate them.
