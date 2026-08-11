# 🏛️ OpenITA — Community Edition

**OpenITA** is a modern, transparent, and accessible web portal template for Thai local government agencies (อบต., เทศบาล, อบจ.). It is structured around the Integrity and Transparency Assessment (**ITA**) indicators (O1–O41) established by the Office of the NACC (สำนักงาน ป.ป.ช.).

The current implementation is a fully localized (Thai/English) portal with a civic "royal blue & gold" design system: a homepage, an ITA documents hub with category filters, a news section, bilingual detail pages, and built-in SEO.

---

## 🚀 Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.3 (App Router, Turbopack) |
| Library | React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| UI primitives | Shadcn UI v5 (`radix` base, Nova preset) |
| Icons | Lucide React |
| Fonts | Noto Sans Thai (body), Noto Serif Thai (headings), Geist Mono |
| SEO | Native `Metadata` API + `sitemap.ts` / `robots.ts` / JSON-LD |

---

## 🛠️ Getting Started

### Prerequisites

Node.js **18.18+** (Node 20+ recommended) and `npm`.

### Commands

```bash
npm install        # Install dependencies
npm run dev        # Start development server (http://localhost:3000)
npm run build      # Type-check & build for production
npm run start      # Start the production server
npm run lint       # Run ESLint
node scripts/generate-og-image.mjs   # Regenerate public/og-image.png (no deps)
```

Opening **http://localhost:3000** redirects to the default locale **`/th`**; the English version lives at **`/en`**.

---

## 🗺️ Routes & Pages

All routes are localized under `/[lang]` (`th` | `en`) and statically generated:

| Route | Page | Notes |
| --- | --- | --- |
| `/` | Homepage | Hero, quick-access categories, ITA dashboard, latest documents, news, process, CTA, footer — plus a **mobile bottom nav** (all pages, < `lg`) |
| `/ita` | ITA documents hub | URL-driven category filter chips (`?category=…`) + search (`?q=…` by title/code/category), result count, empty state, fiscal-year report archive |
| — | **Full O1–O41 coverage** | All 41 ITA indicators have a dashboard card **and** a downloadable document (41 mock docs, 82 SSG detail pages) |
| `/ita/[code]` | Document detail | e.g. `/ita/o33` — breadcrumb, meta sidebar, download, related documents + related news (cross-links) |
| `/news` | News list | Data-driven category filter chips + search (`?q=…` by title/category), news cards |
| `/news/[id]` | News article | e.g. `/news/news-01` — breadcrumb, full bilingual body (paragraphs), published/category meta, related news + related documents (cross-links), `NewsArticle` JSON-LD |
| `/_not-found` | Localized 404 | Generic bilingual "page not found" |
| `/sitemap.xml`, `/robots.txt` | SEO | Auto-generated from the data layer |

Homepage sections live in `src/components/Home*.tsx` (server components).

---

## 📁 Project Structure

```text
src/
├── app/
│   ├── [lang]/
│   │   ├── layout.tsx          # ONLY root layout (<html> & <body>, fonts, SEO metadata, org JSON-LD)
│   │   ├── page.tsx            # Localized homepage
│   │   ├── not-found.tsx       # Localized 404
│   │   ├── ita/
│   │   │   ├── page.tsx        # ITA documents hub (category filters)
│   │   │   └── [code]/page.tsx # Document detail
│   │   └── news/
│   │       ├── page.tsx        # News list (category filters)
│   │       └── [id]/page.tsx   # News article detail
│   ├── globals.css             # Tailwind v4 + civic design tokens
│   ├── icon.svg                # Favicon (gold pavilion on navy tile)
│   ├── robots.ts               # robots.txt route handler
│   └── sitemap.ts              # sitemap.xml route handler
├── components/
│   ├── ui/                     # Shadcn v5 primitives (button, badge, card, tabs, input, sheet)
│   ├── BottomNav.tsx           # Mobile bottom navigation (< lg; client, pathname active-state)
│   ├── DemoBanner.tsx          # Demo-mode banner (server)
│   ├── FilterChips.tsx         # Generic URL-driven filter chip row (server)
│   ├── FloatingActions.tsx     # Floating buttons: report shortcut (→ /ita/o39) + scroll-to-top (client)
│   ├── Footer.tsx              # Navy footer
│   ├── Header.tsx              # Sticky header (server) + desktop search box
│   ├── HeaderSheet.tsx         # Client mobile sheet (menu, closes on navigate)
│   ├── Home*.tsx               # Homepage sections (server components)
│   ├── InlineScript.tsx        # Client pre-paint script helper (silences React script-tag warning)
│   ├── ItaFilterChips.tsx      # ITA category chips built on FilterChips
│   ├── LanguageSwitcher.tsx    # TH/EN toggle ('use client')
│   ├── OrgLogo.tsx             # SVG pavilion organisation mark
│   ├── PageHeader.tsx          # Navy page header with breadcrumb + eyebrow
│   ├── RelatedDocRow.tsx       # Compact ITA-document row for related-documents sections
│   ├── SearchBox.tsx           # Header search ('use client') — segmented docs/news target, URL-synced `?q=`, → results
│   └── ThemeToggle.tsx         # Dark-mode toggle ('use client', localStorage + system preference)
├── data/
│   └── mock-data.ts            # Centralized mock dataset (documents, news, indicators, stats)
├── i18n/
│   ├── config.ts               # locales, defaultLocale, isLocale type guard
│   ├── request.ts              # getDictionary()/getLocale() via next/root-params
│   └── dictionaries/
│       ├── th.json
│       └── en.json
├── lib/
│   ├── categories.ts           # Category order, type guard, localized labels, code slugs
│   ├── config.ts               # SITE_CONFIG (identity, contact, siteUrl, isDemoMode)
│   ├── data-service.ts         # Data layer with DB/mock fallback
│   ├── format.ts               # Locale-aware date formatting (Buddhist Era for Thai)
│   ├── search.ts               # matchesQuery()/normalizeSearch() — shared ?q= matching
│   ├── seo.ts                  # buildMetadata(), orgJsonLd(), newsArticleJsonLd()
│   ├── theme.ts                # Theme storage key + pre-paint init script (shared server/client)
│   └── utils.ts                # cn() helper (clsx + tailwind-merge)
├── proxy.ts                    # Locale redirect (Next 16 `proxy` convention)
└── types/
    └── open-ita.ts             # TypeScript domain models
public/
├── downloads/                  # Placeholder PDFs referenced by mock documents
└── og-image.png                # Branded Open Graph image (generated, 1200×630)
scripts/
└── generate-og-image.mjs       # Zero-dependency OG image generator
```

---

## 🏗️ Core Architecture Rules

### 1. Internationalization via `src/i18n/` + `next/root-params`

Locale config and dictionary loaders live strictly inside `src/i18n/`. Server code resolves the current locale without prop drilling:

```typescript
// src/i18n/config.ts
export const locales = ["th", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "th";
export function isLocale(value: unknown): value is Locale { /* ... */ }
```

```typescript
// src/i18n/request.ts
import "server-only";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { isLocale } from "./config";

export async function getDictionary() {
  const currentLocale = await lang();
  if (!isLocale(currentLocale)) notFound();
  return dictionaries[currentLocale]();
}
```

Client components that need the locale (e.g. `LanguageSwitcher`) receive it as a prop from a server component — `next/root-params` is server-only.

### 2. Single Root Layout

`<html>` and `<body>` exist **only** in `src/app/[lang]/layout.tsx`. Do **not** create a root `src/app/layout.tsx` outside `[lang]` — it causes fatal hydration mismatch errors. The layout defines fonts, `generateMetadata`, viewport/themeColor, the skip link, and the `GovernmentOrganization` JSON-LD script.

### 3. Locale Redirect via `src/proxy.ts`

Next.js 16 renamed the `middleware` convention to `proxy` (middleware is deprecated). `src/proxy.ts` redirects any unlocalized path to the default locale. The matcher excludes static assets and downloads (`pdf|doc|docx|xls|xlsx|zip`) **and `xml`** so `sitemap.xml` is served directly — keep the exclusion list in sync when adding public assets.

### 4. Data Access Layer & Demo Mode Guard

Never import `mock-data.ts` directly into UI components or pages. Always fetch through `src/lib/data-service.ts`, which switches between the bundled mock dataset and future real queries based on `SITE_CONFIG.isDemoMode`.

### 5. Static Generation

`src/app/[lang]/layout.tsx` exports `generateStaticParams` for `th`/`en`; the ITA and news detail pages export their own for every code/id, so all routes prerender as static HTML at build time.

### 6. URL-driven filtering & search

List pages (`/ita`, `/news`) filter via `searchParams` (`?category=…`) using plain links — no client JavaScript required, and filter states are shareable/bookmarkable. The chips are rendered by the shared server component **`FilterChips`** (props: `items` of `{ label, href, count, active }`, `ariaLabel`; the active chip gets `aria-current="page"`). The ITA hub wraps it as **`ItaFilterChips`** with the localized category order/counts, while the news page feeds it data-driven categories directly — reuse `FilterChips` for any new filter UI.

The header search box (client `SearchBox`) navigates to `/{lang}/ita?q=…` or `/{lang}/news?q=…`; the list pages also match `?q=…` case-insensitively against titles, document codes (`O33`), and category labels via `src/lib/search.ts`. A search query hides the category chips and shows a results banner with a clear-search action.

The search box reads the URL `?q=` via `useSearchParams`, so it **shows the active query** (and re-syncs on submit, back/forward, filter chips, and language switches). It lives in `Header` wrapped in `<Suspense>` with a space-reserving fallback (per the Next 16 `useSearchParams` docs, so static routes stay prerendered); state is keyed by `pathname + ?q=` and resets via remount — no `setState` in effects or render. It also has a segmented documents/news toggle (replacing the old `<select>`), Esc-to-clear, and `enterKeyHint="search"` on mobile keyboards.

---

## 🔍 SEO Support

- **Metadata:** every page exports `generateMetadata` built through `src/lib/seo.ts` `buildMetadata()`, which sets `metadataBase`, canonical URL, hreflang alternates (`th`/`en`/`x-default`), Open Graph and Twitter cards (1200×630 `og-image.png`).
- **Structured data:** `GovernmentOrganization` JSON-LD in the root layout; `NewsArticle` JSON-LD on news detail pages.
- **`sitemap.xml`:** `src/app/sitemap.ts` lists all static URLs (home, ITA hub, every document, news list, every article) in both locales, with `lastModified` from publish dates.
- **`robots.txt`:** `src/app/robots.ts` allows all and points crawlers at the sitemap.
- **Favicon:** `src/app/icon.svg` serves as the app icon.
- **Site URL:** the canonical origin is `SITE_CONFIG.siteUrl` in `src/lib/config.ts` — **replace the placeholder before deploying**.

---

## 🎨 Design System

- **Palette (light):** warm paper background, deep navy ink text, royal blue `--primary`, gold `--gold` accents, soft gold `--accent`.
- **Dark mode:** a navy-based `.dark` palette is defined in `globals.css`. The header **dark-mode toggle** (`ThemeToggle`) persists the choice to `localStorage` (`openita-theme`); an inline pre-paint script in the root layout applies the stored or system preference before first paint (no flash), and a `useSyncExternalStore` keeps multiple toggles in sync.
- **Typography:** Noto Sans Thai for UI/body, Noto Serif Thai for display headings (`font-heading`), Geist Mono for code.
- **Primitives:** shadcn v5 components in `src/components/ui/` (Button, Badge, Card, Tabs, Input, Sheet) with the `radix` base library.
- **Responsive & adaptive:** mobile-first breakpoints across every section — the sticky header is a compact `h-14` row on phones with a dedicated search row below `lg`; the ITA dashboard tabs scroll horizontally on small screens (`snap-x`, scrollbar hidden via the `no-scrollbar` utility in `globals.css`); `/ita` archive rows stack their download button under the text on phones; long breadcrumb titles truncate below `sm` (`max-w-[13rem] truncate sm:max-w-none`); hero/section spacing tightens below `sm` (`py-16 sm:py-20 lg:py-24`, hero `gap-10 sm:gap-14`). A **mobile bottom nav** (`BottomNav`, mounted in the root layout) shows the five main links below `lg` — fixed to the bottom with `pb-safe` for the home indicator, pathname-based active state, and the footer reserves its height (`pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))]`). A **floating action group** (`FloatingActions`, mounted in the layout) adds a persistent red "report misconduct" shortcut (→ `/ita/o39`, the whistleblowing-channels indicator) plus a scroll-to-top button that appears after ~300px — it clears the bottom nav on mobile via the same `env(safe-area-inset-bottom)` clearance, and honours `prefers-reduced-motion` for its smooth scroll. A global `prefers-reduced-motion` block in `globals.css` neutralizes decorative transitions, hover lifts and smooth scrolling when the OS setting is on (WCAG 2.1 SC 2.3.3).

---

## 🏷️ ITA Compliance (O1–O41)

The mock dataset covers **all 41 ITA indicators (O1–O41)** across the four bands below — every indicator appears in the homepage dashboard (status + score) and has a downloadable document on `/ita`. Indicator names/statuses/scores are placeholder data (demo mode); replace them with the current-year NACC manual wording when deploying:

| Range | Category | Description |
| --- | --- | --- |
| O1–O9 | Basic info & policies | Structure, executives, development plan, financial reports |
| O10–O17 | Procurement | Procurement plans, estimated prices, procurement results |
| O18–O26 | HR & operations | Staffing, personnel, work manual, risk management |
| O27–O41 | Integrity & anti-corruption | Anti-corruption practice, ITA report, whistleblowing, ethics (O41) |

---

## 📦 Data Models

Domain types live in `src/types/open-ita.ts`. All user-facing text is bilingual via `LocalizedText`; data is always fetched through `src/lib/data-service.ts` (never import `mock-data.ts` into UI code).

```typescript
export type LocalizedText = { th: string; en: string };

export interface ItaDocument {
  id: string;
  itaCode: string;        // e.g. "O1", "O14", "O36"
  title: LocalizedText;
  category: "policy" | "procurement" | "hr" | "budget";
  fileUrl: string;
  fileSize: string;
  publishDate: string;    // ISO YYYY-MM-DD
  downloadCount: number;
}

export interface NewsItem {
  id: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;    // full article — paragraphs separated by blank lines
  category: LocalizedText;
  publishDate: string;
}

export interface ArchiveReport {
  id: string;
  fiscalYear: number;     // Buddhist Era, e.g. 2569
  title: LocalizedText;
  fileUrl: string;
  fileSize: string;
  publishDate: string;    // ISO YYYY-MM-DD
  score: number;          // 0–100 transparency score for that year
}
```

`NewsItem.body` holds the full bilingual article text — the `/news/[id]` page splits it on blank lines into paragraphs (and feeds the `NewsArticle` JSON-LD), while `excerpt` is shown on list cards and the homepage. Detail pages cross-link content: `/ita/[code]` shows related news and `/news/[id]` shows related documents (matched via a document-category ↔ news-category map in `data-service.ts`). The `/ita` page renders an **archive section** of `ArchiveReport`s (annual ITA assessment reports, newest fiscal year first, direct PDF downloads). Also defined: `ItaIndicator` (code, title, group, status, score), `ItaStatus`, `ItaGroup`, `OrgStats`.

---

## 🧪 Demo Mode

With `SITE_CONFIG.isDemoMode = true` the site renders the bundled mock dataset and shows a demo banner. Placeholder PDF files under `public/downloads/` make the download buttons functional.

---

## 🗓️ Roadmap

- Procurement hub & bidding details page
- Complaints / whistleblowing channel

---

## 🤖 AI Agent Integration

* **`AGENTS.md`** — Architecture constraints and coding standards for AI assistants (Cursor, Claude Code, etc.). Note: the `nextjs-agent-rules` block at the top of `AGENTS.md` is auto-managed by `next dev`; project-specific rules live below it.
