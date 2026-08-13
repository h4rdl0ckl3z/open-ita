# DATA_SCHEMA.md — OpenITA Data Model & Mock Dataset Reference

A reference for the OpenITA Community Edition **domain types** (`src/types/open-ita.ts`) and the **centralized mock dataset** (`src/data/mock-data.ts`). This is the single source of truth for the shape of every content entity, the invariants that keep the portal consistent, and how the mock data maps onto the types.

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

Consumed via `getSiteConfig()` (data-service), which deep-merges DB overrides over `DEFAULT_SITE_CONFIG`.

---

## 5. Corporate homepage content (Phase 4)

| Type | Shape |
|---|---|
| `CorporateFeature` | `{ id, title: LocalizedText, desc: LocalizedText }` — icon keyed by `id` |
| `CorporateTestimonial` | `{ id, quote, author, role }` (all `LocalizedText`) |
| `PricingTier` | `{ id, name, price, description, features: LocalizedText[], popular: boolean }` — price is a localized string |
| `CorporateContent` | `{ features: CorporateFeature[]; testimonials: CorporateTestimonial[]; pricing: PricingTier[] }` |

---

## 6. Mock dataset (`src/data/mock-data.ts`)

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

## 7. Invariants & maintenance rules

When editing `mock-data.ts`, keep every rule below — the list pages, dashboard counts, sitemap and SSG detail pages all derive from these arrays.

1. **Full O1–O41 coverage, twice.** `mockIndicators` **and** `mockDocuments` must each contain **all 41 indicators** — one `ItaIndicator` and one `ItaDocument` per code. Adding/removing an O-code in one array without the other breaks `/ita`, the homepage dashboard counts, `getCategoryCounts`, the sitemap and the SSG detail pages.
2. **Placeholder PDFs.** Every `fileUrl` in `mockDocuments`, `mockProcurementNotices`, `mockArchiveReports` and news `jobMeta` attachments must have a matching file under `public/downloads/` (copy an existing one for a new code).
3. **Stats consistency.** `mockStats.documentsTotal` and `indicatorsTotal` stay `41`; `transparencyScore` matches the latest `ArchiveReport` score (86.4).
4. **Job openings derive from news.** Keep `job-*.pdf` placeholders in sync with the `ประชาสัมพันธ์`/`Public notice` news items that carry `jobMeta`; `getJobOpenings()` reads from those items, not a separate dataset.
5. **e-GP notices** ↔ their PDFs under `public/downloads/` must stay in sync; the homepage announcements band links into `/e-gp`.
6. **e-Services:** keep at least one service per category so no LAO menu group renders empty.
7. **Theme:** keep `mockTheme` consistent with `SITE_CONFIG` (single org); `getOrgTheme()` prefers `theme-override.json` (written by the admin theme editor) over `mockTheme`.
8. **Access only through the data service** — never import `mock-data.ts` into UI components or pages, and never bypass `SITE_CONFIG.isDemoMode`.
