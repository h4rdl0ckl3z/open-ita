# DATA_SCHEMA.md — OpenITA Data Model & Mock Dataset Reference

A reference for the OpenITA Community Edition **domain types** (`src/types/open-ita.ts`), the **centralized mock dataset** (`src/data/mock-data.ts`) and the **database schema** (`src/db/`). This is the single source of truth for the shape of every content entity, the invariants that keep the portal consistent, how the mock data maps onto the types, and how the types map onto the Postgres tables.

> **Architecture rule:** UI components and pages **never import `src/data/mock-data.ts` directly**. All data access goes through `src/lib/data-service.ts`, which switches on `SITE_CONFIG.isDemoMode` between the mock dataset and future real DB queries.

---

## 1. Conventions used across all types

| Convention | Rule |
|---|---|
| **Bilingual text** | Every user-facing string is a `LocalizedText` (`{ th: string; en: string }`) — never a bare string. |
| **Dates** | `publishDate`, `deadline`, `jobMeta.deadline` are ISO strings `YYYY-MM-DD`. |
| **Fiscal years** | `ArchiveReport.fiscalYear` is a **Buddhist Era** year (e.g. `2569` = CE 2026). |
| **Files** | `fileUrl`/`fileSize` point at placeholder PDFs under `public/downloads/` in demo mode; keep them in sync with the mock records. |
| **Scores** | Transparency scores are `0–100` numbers. |

---

## 2. Core content types

### 2.1 `ItaDocument` — a disclosed ITA document

```ts
interface ItaDocument {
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

**Categories** (`ItaCategory`): `policy`, `procurement`, `hr`, `budget`.

### 2.2 `ItaIndicator` — one ITA dashboard indicator (O1–O41)

```ts
interface ItaIndicator {
  code: string;              // "O1" … "O41"
  title: LocalizedText;
  group: ItaGroup;           // "basic" | "procurement" | "hr" | "integrity"
  status: ItaStatus;         // "published" | "preparing" | "pending"
  score: number;             // 0–100 disclosure completeness
}
```

**Groups** (`ItaGroup`) mirror the NACC bands:

| Group | Indicator range | Name (th) |
|---|---|---|
| `basic` | O1–O9 | ข้อมูลพื้นฐาน |
| `procurement` | O10–O17 | การจัดซื้อจัดจ้าง |
| `hr` | O18–O26 | การบริหารทรัพยากรบุคคล |
| `integrity` | O27–O41 | การส่งเสริมความโปร่งใส / ต้านทุจริต |

### 2.3 `NewsItem` — news, announcements, job postings, events

```ts
interface NewsItem {
  id: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;        // paragraphs separated by blank lines ("\n\n")
  category: LocalizedText;    // e.g. { th: "ประชาสัมพันธ์", en: "Public notice" }
  publishDate: string;        // ISO YYYY-MM-DD
  fileUrl?: string;           // optional attachment (e.g. job posting PDF)
  fileSize?: string;
  media?: {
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
}
```

**Job openings are not a separate dataset** — the homepage jobs panel and `/news?category=ประชาสัมพันธ์` derive from `NewsItem`s that carry `jobMeta`, through `getJobOpenings()` in the data service.

**Rich-media events** live in the `กิจกรรม`/`Events` category and use `media`. Cover containers are `aspect-[3/2]`; real uploads are normalized to 1200×800 / 640×427 WebP via `scripts/process-covers.mjs`.

### 2.4 `ArchiveReport` — annual ITA assessment report

```ts
interface ArchiveReport {
  id: string;            // "ita-2569"
  fiscalYear: number;    // Buddhist Era, e.g. 2569
  title: LocalizedText;
  fileUrl: string;
  fileSize: string;
  publishDate: string;   // ISO YYYY-MM-DD
  score: number;         // 0–100
}
```

### 2.5 `OrgStats` — homepage stats band

```ts
interface OrgStats {
  indicatorsTotal: number;    // 41
  documentsTotal: number;     // 41
  downloadsTotal: number;     // 12480
  transparencyScore: number;  // 0–100, latest ITA score
}
```

### 2.6 `ProcurementNotice` — e-GP announcement

```ts
interface ProcurementNotice {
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

### 2.7 `JobOpening` — defined but not mocked directly

`JobOpening` is a convenience type for the homepage jobs panel. **There is no `mockJobOpenings` export** — the data service derives job openings from `NewsItem`s with `jobMeta` (`getJobOpenings()`).

---

## 3. e-Services module

### 3.1 `EService` — one LAO e-service

```ts
interface EService {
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

**Categories** (`EServiceCategory`): `citizen` (Citizen Services), `business` (Business Services), `tracking` (Tracking & Support). **Statuses** (`EServiceStatus`): `online` / `inperson` / `hybrid`.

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

### 4.2 `ThemeConfig`

```ts
interface ThemeConfig {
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

**`ThemePalette`** keys map to the design tokens in `globals.css` (values are valid CSS colors — hex or `oklch(...)`): `primary`, `primaryForeground`, `secondary`, `secondaryForeground`, `accent`, `accentForeground`, `background`, `foreground`, `mutedForeground`, `gold`, `goldForeground`, `navy`.

**`ThemeSection`**: `{ id: string; type: SectionType; visible: boolean; order: number }`.

### 4.3 `ThemePreset`

```ts
interface ThemePreset {
  id: string;
  label: LocalizedText;
  orgType: OrgType;
  tokens: ThemeConfig["tokens"];
  layout?: { heroStyle: HeroStyle; sections: ThemeSection[] }; // corporate presets swap the homepage
}
```

### 4.4 `WebConfig` — persisted settings row

`WebConfig` mirrors the single `web_config` table row (`src/db/schema/settings.ts`; fixed id — single-org, no org key): `egpId`, `orgType`, `theme: ThemeConfig | null`, `themeVersion`, `publishedAt: string | null`, `siteConfig: SiteConfig | null`.

### 4.5 `SiteConfig` — admin-editable site settings

```ts
interface SiteConfig {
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

Consumed via `getSiteConfig()` (data-service), which deep-merges DB overrides over `DEFAULT_SITE_CONFIG`. The row that persists both `theme` and `siteConfig` is documented in §5.

---

## 5. Database schema (`src/db/`)

Production storage is **PostgreSQL 16+ via Drizzle ORM (postgres.js)**. The connection is **lazy** — `src/db/index.ts` never opens a socket at import time, so the static build and demo mode can import it safely; every caller guards on `process.env.DATABASE_URL` before calling `getDb()` (the data service does; Better Auth falls back to the in-memory adapter; `npm run db:seed` requires a database by design).

Two schema modules:

- `src/db/schema/settings.ts` — the **`web_config`** row (theme engine + site settings; the `WebConfig` type in §4.4 maps to it).
- `src/db/schema/auth-schema.ts` — the **Better Auth** tables (`users`, `sessions`, `accounts`, `verifications`; `src/lib/auth.ts` wires them via `drizzleAdapter` when `DATABASE_URL` is set, `memoryAdapter` otherwise).

JSONB columns are typed with Drizzle's `$type<…>()` so a row maps 1:1 to the domain types (`ThemeConfig`, `SiteConfig`, `OrgType`) and the JSON documents can evolve without migrations. `org_type` is a text column constrained to the `OrgType` union (inline CHECK, not a PG enum type), so adding a value later is a plain column-constraint change.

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

### 5.4 Seed (`npm run db:seed`)

`src/db/seed/index.ts` — idempotent (re-running upserts / skips):

- **`seedWebConfig()`** — upserts the single `web_config` row: `theme` from `mockTheme`, `site_config` from `DEFAULT_SITE_CONFIG`, `egp_id` from `SITE_CONFIG.egpId`.
- **`seedAdmin()`** — creates the admin account via the admin plugin's `auth.api.createUser` using `ADMIN_EMAIL` / `ADMIN_PASSWORD` (defaults `admin@thungsuk.go.th` / `admin1234`, see `.env.example`), then forces `role = 'admin'` + `email_verified = true`. An existing account with the same email is left untouched — re-running never resets the password.

---

## 6. Corporate homepage content (Phase 4)

| Type | Shape |
|---|---|
| `CorporateFeature` | `{ id, title: LocalizedText, desc: LocalizedText }` — icon keyed by `id` |
| `CorporateTestimonial` | `{ id, quote, author, role }` (all `LocalizedText`) |
| `PricingTier` | `{ id, name, price, description, features: LocalizedText[], popular: boolean }` — price is a localized string |
| `CorporateContent` | `{ features: CorporateFeature[]; testimonials: CorporateTestimonial[]; pricing: PricingTier[] }` |

---

## 7. Mock dataset (`src/data/mock-data.ts`)

All exports and their current contents (verified against the source):

| Export | Type | Count | IDs / notes |
|---|---|---|---|
| `mockDocuments` | `ItaDocument[]` | **41** | `doc-01`… — covers **every O-code O1–O41**. Categories: `policy` 20, `hr` 11, `procurement` 8, `budget` 2 |
| `mockIndicators` | `ItaIndicator[]` | **41** | `O1`…`O41` — one per code, same O-coverage as `mockDocuments`. Groups: basic O1–O9, procurement O10–O17, hr O18–O26, integrity O27–O41 |
| `mockNews` | `NewsItem[]` | 14 | `news-01`… Categories: `กิจกรรม` (Events) 7, `ประชาสัมพันธ์` (Public notice) 5, `ประกาศ` (Announcement) 1, `จัดซื้อจัดจ้าง` (Procurement) 1. Job postings carry `jobMeta` |
| `mockProcurementNotices` | `ProcurementNotice[]` | 4 | `egp-01`…`egp-04` |
| `mockArchiveReports` | `ArchiveReport[]` | 4 | `ita-2566`…`ita-2569` (Buddhist Era fiscal years) |
| `mockStats` | `OrgStats` | — | `indicatorsTotal: 41`, `documentsTotal: 41`, `downloadsTotal: 12480`, `transparencyScore: 86.4` |
| `mockEServices` | `EService[]` | 9 | `es-01`…`es-09` — at least one per category (citizen/business/tracking) |
| `mockTheme` | `ThemeConfig` | — | Default government theme (`gov-slider`, rounded, noto fonts) |
| `mockThemePresets` | `ThemePreset[]` | 6 | 2 government + 2 corporate + 2 high-contrast; corporate presets carry a `layout` |
| `mockCorporateContent` | `CorporateContent` | 6 + 3 + 3 | 6 features, 3 testimonials, 3 pricing tiers |

### 6.1 Example records

```ts
// mockDocuments entry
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

// mockIndicators entry
{ code: "O33", title: { th: "รายงานผลการประเมินคุณธรรมและความโปร่งใส", en: "ITA assessment report" }, group: "integrity", status: "published", score: 92 }

// mockEServices entry (id es-01)
{
  id: "es-01",
  slug: "tax-payment",
  title: { th: "ชำระภาษีท้องถิ่นออนไลน์", en: "Pay local taxes online" },
  category: "citizen",
  status: "online",
  fees: { th: "ตามอัตราภาษีที่กฎหมายกำหนด", en: "As prescribed by law" },
  // … prerequisites, steps, documents, thaId: true
}
```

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
