<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# 🤖 OpenITA — Project Developer Guidelines

> The block above is auto-managed by `next dev`. Everything below is project-specific and preserved.

## 1. Context & Objectives

* **Project:** OpenITA (Community Edition) — a bilingual (Thai/English) transparency portal for Thai local government agencies, structured around the NACC Integrity and Transparency Assessment (ITA, indicators O1–O41).
* **Current scope:** a statically-generated localized portal (`/th`, `/en`) with a homepage, an ITA documents hub (`/ita` + `/ita/[code]`), a news section (`/news` + `/news/[id]`), a localized 404, and built-in SEO.
* **ITA 41 coverage:** the mock dataset must always include **all 41 indicators (O1–O41)** — one `ItaIndicator` (dashboard) **and** one `ItaDocument` per code across the four groups (`basic` O1–O9, `procurement` O10–O17, `hr` O18–O26, `integrity` O27–O41). When editing `mock-data.ts`, keep every O-code present in both arrays and add the matching placeholder PDF under `public/downloads/` (copy an existing one) — the `/ita` list, homepage dashboard counts, `getCategoryCounts`, the sitemap and the SSG detail pages all derive from these arrays.
* **Stack:** Next.js 16.3 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS v4, Shadcn UI v5 (`radix` base, Nova preset), Lucide React.

## 2. Essential Commands

```bash
npm run dev      # Development server (http://localhost:3000 → /th)
npm run build    # Type-check + production build (runs `next build`)
npm run start    # Serve the production build
npm run lint     # ESLint
```

## 3. Core Architecture Rules

### 3.1 Localized routes & `next/root-params`

* All routes live under `src/app/[lang]/` (`th` | `en`). The locale is resolved in **server** code with `next/root-params` — never prop-drill `lang` to server components:

```typescript
// src/i18n/request.ts
import "server-only";
import { lang } from "next/root-params";
import { isLocale } from "./config";

export async function getDictionary() {
  const currentLocale = await lang();
  if (!isLocale(currentLocale)) notFound();
  return dictionaries[currentLocale]();
}
```

* Client components needing the locale (e.g. `LanguageSwitcher`) receive it as a prop from a server parent — `next/root-params` is **server-only**.
* Add new strings to **both** `src/i18n/dictionaries/th.json` and `en.json`; components consume them via `Dictionary` (the inferred type of `getDictionary`).

### 3.2 Root layout protection

* `<html>` and `<body>` exist **only** in `src/app/[lang]/layout.tsx`.
* ❌ Never create a root `src/app/layout.tsx` outside `[lang]` — fatal hydration mismatch.

### 3.3 Locale redirect via `src/proxy.ts` (not middleware)

* Next.js 16 renamed `middleware` → `proxy`; `middleware.ts` is **deprecated**. Keep the redirect logic in `src/proxy.ts`.
* The matcher must exclude static assets **including downloads** (`pdf|doc|docx|xls|xlsx|zip`) or `public/downloads/*` files get redirected instead of served.

### 3.4 Data layer & Demo Mode guard

* All data access goes through **`src/lib/data-service.ts`**.
* ❌ Never import `src/data/mock-data.ts` into UI components or pages.
* `data-service.ts` inspects `SITE_CONFIG.isDemoMode` to switch between mock data and future real queries. Do not remove or bypass that guard.

### 3.5 Static generation

* `src/app/[lang]/layout.tsx` exports `generateStaticParams()` for `th`/`en`; the ITA (`/ita/[code]`) and news (`/news/[id]`) detail pages export their own — keep them so every route prerenders as static HTML.

### 3.6 URL-driven filtering & search

* List pages (`/ita`, `/news`) filter via `searchParams` (`?category=…`) using **plain links** (no client JS) — filter states are shareable. `searchParams` is a Promise in Next 16 and must be awaited; values are already URL-decoded.
* Filter chips are rendered by the shared server component **`FilterChips`** (`src/components/FilterChips.tsx`) — props `items: { label, href, count, active }[]`, `ariaLabel`, optional `className`; the active chip carries `aria-current="page"`. **`ItaFilterChips`** wraps it with the ITA category order + localized labels/counts; the news page passes data-driven categories directly. Reuse `FilterChips` for any new filter UI — do not hand-roll chip markup.
* The header **`SearchBox`** (`'use client'`, in `src/components/SearchBox.tsx`) navigates to `/{lang}/ita?q=…` or `/{lang}/news?q=…`. Both list pages match `?q=…` case-insensitively against titles, document codes (`O33`) and category labels via `src/lib/search.ts` (`matchesQuery`). A query hides the category chips and shows a search-results banner with a clear action.
* `SearchBox` reads the URL query via **`useSearchParams`** — it must stay wrapped in a `<Suspense>` boundary (with a space-reserving fallback) wherever it is rendered, or static routes bail out of prerendering. State (query + target) is keyed by `pathname + ?q=` on an inner component and resets by **remount** — never sync URL→state with `setState` in effects or during render (fails the `react-hooks/set-state-*` lint rules). It uses a segmented documents/news toggle (`aria-pressed`), Esc-to-clear, and `enterKeyHint="search"`; the `×` button also drops an active `?q=` from the URL.
* Mobile: the sheet lives in the client `src/components/HeaderSheet.tsx` (so it can close after `router.push`); keep it client — the header itself stays a server component.

### 3.7 SEO

* Every page exports `generateMetadata` built through **`src/lib/seo.ts`** `buildMetadata()` — sets canonical URL, hreflang alternates (`th`/`en`/`x-default`), Open Graph and Twitter cards.
* The canonical origin is `SITE_CONFIG.siteUrl` (placeholder — change before deploying).
* JSON-LD: `GovernmentOrganization` lives in the root layout; `NewsArticle` on news detail pages.
* `src/app/sitemap.ts` lists **all** static URLs — add new routes there. `src/app/robots.ts` references it.
* When adding public assets, keep the `src/proxy.ts` matcher exclusion list in sync (it must exclude `xml` so `sitemap.xml` is served directly).
* Regenerate `public/og-image.png` with `node scripts/generate-og-image.mjs` if the brand changes.

## 4. Directory Structure Map

```text
src/
├── app/
│   ├── [lang]/
│   │   ├── layout.tsx     # ONLY root layout (<html>, <body>, fonts, metadata, org JSON-LD)
│   │   ├── page.tsx       # Homepage composition (fetches via data-service)
│   │   ├── not-found.tsx  # Localized 404
│   │   ├── ita/
│   │   │   ├── page.tsx        # ITA documents hub (category filters)
│   │   │   └── [code]/page.tsx # Document detail + related docs
│   │   └── news/
│   │       ├── page.tsx        # News list (category filters)
│   │       └── [id]/page.tsx   # News article + NewsArticle JSON-LD
│   ├── globals.css        # Tailwind v4 + civic design tokens (royal blue & gold)
│   ├── icon.svg           # Favicon
│   ├── robots.ts          # robots.txt
│   └── sitemap.ts         # sitemap.xml (all static URLs)
├── components/
│   ├── ui/                # Shadcn v5 primitives (button, badge, card, tabs, input, sheet)
│   ├── BottomNav.tsx      # Mobile bottom navigation (< lg; client, pathname active-state)
│   ├── DemoBanner.tsx     # Demo-mode banner (server)
│   ├── FilterChips.tsx    # Generic URL-driven filter chip row (server)
│   ├── FloatingActions.tsx # Floating buttons: report shortcut (→ /ita/o39) + scroll-to-top (client)
│   ├── Footer.tsx         # Navy footer (server)
│   ├── Header.tsx         # Sticky header + desktop search box (server)
│   ├── HeaderSheet.tsx    # Client mobile sheet (menu; closes on navigate)
│   ├── Home*.tsx          # Homepage sections (server components)
│   ├── InlineScript.tsx   # Client pre-paint script helper (avoids React script-tag warning)
│   ├── ItaFilterChips.tsx # ITA category chips (built on FilterChips)
│   ├── LanguageSwitcher.tsx # TH/EN toggle ('use client')
│   ├── OrgLogo.tsx        # SVG organisation mark
│   ├── PageHeader.tsx     # Navy page header (breadcrumb + eyebrow)
│   ├── RelatedDocRow.tsx  # Compact ITA-document row for related-documents sections
│   ├── SearchBox.tsx      # Header search ('use client') — segmented target, URL-synced `?q=`
│   └── ThemeToggle.tsx    # Dark-mode toggle ('use client', localStorage + system pref)
├── data/
│   └── mock-data.ts       # Mock documents, news (with body), indicators, stats
├── i18n/
│   ├── config.ts          # locales, defaultLocale, isLocale
│   ├── request.ts         # getDictionary(), getLocale()
│   └── dictionaries/      # th.json, en.json
├── lib/
│   ├── categories.ts      # Category order, guard, labels, code slugs
│   ├── config.ts          # SITE_CONFIG (identity, contact, siteUrl, isDemoMode)
│   ├── data-service.ts    # Data layer with DB/mock fallback
│   ├── format.ts          # formatDate() — Buddhist Era for Thai
│   ├── search.ts          # matchesQuery()/normalizeSearch() — shared ?q= matching
│   ├── seo.ts             # buildMetadata(), orgJsonLd(), newsArticleJsonLd()
│   ├── theme.ts           # Theme storage key + pre-paint init script (shared server/client)
│   └── utils.ts           # cn() helper
├── proxy.ts               # Locale redirect (Next 16 proxy convention)
└── types/
    └── open-ita.ts        # Domain models
public/
├── downloads/             # Placeholder PDFs for mock documents
└── og-image.png           # Open Graph image (generated)
scripts/
└── generate-og-image.mjs  # Zero-dependency OG image generator
```

## 5. Design System

* Use the existing tokens from `src/app/globals.css`: `--primary` (royal blue), `--gold`, `--navy`, `--background` (warm paper). Accent utilities: `text-gold`, `bg-navy`, `bg-primary`, `font-heading`.
* Fonts: Noto Sans Thai (body), Noto Serif Thai (headings via `font-heading`), Geist Mono — all defined in the root layout.
* Prefer shadcn v5 primitives (`@/components/ui/*`) + Lucide icons (`lucide-react`).
* **Responsive & adaptive:** build mobile-first with Tailwind breakpoints. Conventions: the sticky header is `h-14` below `lg` (`h-16` above); horizontally-scrollable tab lists use `no-scrollbar snap-x` with `snap-start` triggers (the `no-scrollbar` utility is defined in `globals.css`); rows with a trailing action (e.g. the `/ita` archive rows) stack on phones (`flex-col sm:flex-row`, button `w-full sm:w-auto`); long breadcrumb titles truncate below `sm` (`max-w-[13rem] truncate sm:max-w-none`); section padding is `py-16 sm:py-20 lg:py-24`. The **mobile bottom nav** (`src/components/BottomNav.tsx`) is mounted once in the root layout — it's `fixed bottom-0 z-40 lg:hidden`, reuses `getNavLinks`, marks the active route with `aria-current="page"` (exact/child path matching for `/ita` and `/news`; only the exact home route for the home link), and uses `pb-safe` for the home indicator. Any fixed footer UI must reserve space: the `Footer` keeps `pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0` so the bar never covers the copyright row — keep this in sync if the bar's height changes. The **floating action group** (`src/components/FloatingActions.tsx`, mounted in the layout) is `z-40` and uses `bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:bottom-6` so it clears the bottom nav on mobile; its scroll-to-top button appears via a scroll listener (call `setState` only inside the listener callback, never in the effect body — `react-hooks/set-state-in-effect`) and its `window.scrollTo` respects `prefers-reduced-motion`. If you add or move fixed bottom-right UI, keep the clearance values consistent with `BottomNav`/`Footer`. The global `prefers-reduced-motion` block in `globals.css` disables transitions and smooth scrolling for reduced-motion users — account for it when adding new animations (don't rely on `scroll-behavior` or long `transition-duration`s).
* **Dark mode:** the `.dark` class on `<html>` activates the navy palette (`@custom-variant dark`). The root layout renders the **pre-paint init script** (`src/lib/theme.ts` `themeInitScript`) in `<head>` via the **`InlineScript`** client component (`src/components/InlineScript.tsx`) and sets `suppressHydrationWarning` on `<html>` — keep both when touching the layout. ❌ Never render a raw `<script dangerouslySetInnerHTML>` in a component: React warns "Encountered a script tag while rendering React component" in dev. `InlineScript` renders `type="text/javascript"` on the server (executes during HTML parse) and `type="text/plain"` on the client (inert, no warning). `ThemeToggle` persists to `localStorage` under `THEME_STORAGE_KEY` and reads the class via `useSyncExternalStore` (icons are CSS-switched with `dark:hidden`/`hidden dark:block` — no state-dependent icon rendering). Do not switch to `useState`-in-`useEffect` syncing (fails the `react-hooks/set-state-in-effect` lint rule).

## 6. Type Conventions & ITA Models

`src/types/open-ita.ts` defines the domain models. Follow this shape when extending:

```typescript
export type LocalizedText = { th: string; en: string };
export type ItaCategory = "policy" | "procurement" | "hr" | "budget";
export type ItaStatus = "published" | "preparing" | "pending";
export type ItaGroup = "basic" | "procurement" | "hr" | "integrity";

export interface ItaDocument {
  id: string;
  itaCode: string;        // e.g. "O1", "O14", "O36"
  title: LocalizedText;
  category: ItaCategory;
  fileUrl: string;
  fileSize: string;
  publishDate: string;    // ISO YYYY-MM-DD
  downloadCount: number;
}

export interface NewsItem {
  id: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;    // paragraphs separated by blank lines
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
  score: number;          // 0–100 transparency score
}
```

Also defined: `ItaIndicator` (code, title, group, status, score 0–100), `OrgStats`.

* **Cross-links & archive:** `/ita/[code]` shows related news and `/news/[id]` shows related documents via `getRelatedNewsForDocument()` / `getRelatedDocumentsForNews()` in `data-service.ts` (document-category ↔ news-category map, matched on canonical `th` labels). The `/ita` page renders the annual-report archive from `getArchiveReports()` (rendered with the shared `RelatedDocRow` for doc links). When extending, keep the mapping table in `data-service.ts` in sync with any new categories.

* **`NewsItem.body`** holds the full bilingual article text — paragraphs separated by blank lines. The `/news/[id]` page splits on blank lines (`\n\n`) to render paragraphs and feeds the `NewsArticle` JSON-LD; `excerpt` is used by list cards and the homepage. Fetch news only via `getNews()`, `getNewsById()`, `getRelatedNews()` in `src/lib/data-service.ts`; related news shares a category (matched on the `th` label).

## 7. AI Code Generation Do's & Don'ts

* ✅ **DO** keep components as **Server Components** by default; use `'use client'` only for interactive state or browser APIs (`useState`, `usePathname`, event listeners).
* ✅ **DO** use Lucide icons and render ITA tags clearly (e.g. `<Badge>ITA O41</Badge>`).
* ✅ **DO** use Tailwind v4 utilities with shadcn primitives; add focus-visible styles to custom links.
* ✅ **DO** localize every user-facing string in both dictionaries (no hardcoded Thai/English in components).
* ✅ **DO** build page metadata through `buildMetadata()` in `src/lib/seo.ts` and add new static routes to `src/app/sitemap.ts`.
* ❌ **Do NOT** create `src/app/layout.tsx` outside `[lang]`.
* ❌ **Do NOT** import `mock-data.ts` in UI code or bypass `SITE_CONFIG.isDemoMode`.
* ❌ **Do NOT** reintroduce `src/middleware.ts`; use `src/proxy.ts`.
* ❌ **Do NOT** write inline `style={{ ... }}` attributes; use Tailwind classes (except dynamic values like progress-bar widths, which are fine).
* ❌ **Do NOT** hardcode URLs — use `SITE_CONFIG.siteUrl` (placeholder) for absolute links, metadata and structured data.
