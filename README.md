# 🏛️ OpenITA — Community Edition

**OpenITA** is a modern, transparent, and accessible web portal template for Thai local government agencies (อบต., เทศบาล, อบจ.). It is structured around the Integrity and Transparency Assessment (**ITA**) indicators (O1–O41) established by the Office of the NACC (สำนักงาน ป.ป.ช.).

The current implementation is a fully localized (Thai/English) portal with a civic "royal blue & gold" design system: a homepage, an ITA documents hub with category filters, a news section, an **e-Services module** (LAO menu structure with bilingual guidance pages), legal policy pages, **Gov Web 3.0 compliance** (security headers, PDPA cookie consent, accessibility controls with text scaling & high contrast), and built-in SEO.

---

## 🎯 Community Edition — Positioning

OpenITA Community Edition is a **single Next.js application** built for one organisation at a time — no multi-tenant cloud, no per-org routing (single-org by design; see `THEME_ENGINE.md` §11).

- **All-in-one Next.js app** — one Next.js application serves everything: the localized portal (SSG/SSR pages), API routes + server actions (auth, Web Push, admin tooling), and static assets. No separate frontend/backend services to deploy.
- **Standalone, self-contained per machine** — the whole portal runs on a single machine with `npm run build && npm run start`. It even runs with **zero configuration in demo mode** (bundled mock dataset + in-memory auth); PostgreSQL is optional and only needed to persist theme/site settings and admin accounts.
- **Direct, in-process DB queries (very fast)** — the data layer (`src/lib/data-service.ts`) queries the database directly through Drizzle ORM (postgres.js) inside the app process — no intermediate API service, no extra network hops. In demo mode it serves the bundled mock dataset in-process.
- **Security at the level of a typical standalone application** — Better Auth email/password sessions, admin-gated server actions and uploads, Gov Web 3.0 security headers, PDPA consent, signed sessions — built for the trust level of a typical standalone web application, not a multi-tenant cloud service.
- **Easy self-install for small customers** — prerequisites are just Node.js (and optionally Postgres); `npm run db:seed` creates the admin account and config row; deployment is copying the app to the customer's machine and running the production server.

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
| PWA | Progressive Web Application (PWA) with Next.js — installable, offline app shell + Web Push notifications |
| Web Push | `web-push` (VAPID) server actions + browser Push API |
| Auth | Better Auth v1.6 — email/password admin accounts, in-memory adapter in demo mode, Drizzle/Postgres adapter in production |
| Auth UI | Beautiful, ready-to-use authentication components for Better Auth. Built with shadcn/ui, HeroUI, and Zaidan (SolidJS). Drop in and go. |
| Database | PostgreSQL 16+ + Drizzle ORM via postgres.js (lazy connection, `npm run db:*`) |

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
npm run types      # Regenerate src/i18n/dictionaries/index.ts from en.json (after editing dictionaries)
npm run icons      # Regenerate the PWA icon set in public/icons/
node scripts/generate-hero-images.mjs  # Regenerate the homepage hero artwork (public/images/hero-*.svg, no deps)
node scripts/generate-og-image.mjs   # Regenerate public/og-image.png (no deps)
node scripts/verify-pwa.mjs          # End-to-end PWA/Web Push verification (needs build + start)
```

> **Web Push setup:** copy `.env.example` → `.env.local` and run `npx web-push generate-vapid-keys` to fill `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` (and set `VAPID_SUBJECT`). Without the public key the notifications page shows the “not supported” state.

Opening **http://localhost:3000** redirects to the default locale **`/th`**; the English version lives at **`/en`**.

---

## 🗺️ Routes & Pages

All routes are localized under `/[lang]` (`th` | `en`) and statically generated:

| Route | Page | Notes |
| --- | --- | --- |
| `/` | Homepage | Gov Web 3.0 **Standard Homepage Architecture**: Hero / First Fold (full-bleed promo carousel over generated navy/gold artwork — `public/images/hero-*.svg` — with WCAG play/pause + a frosted-glass Main Highlights panel), a gold **stats band**, a once-per-session **announcement popup**, then an icon-tile **e-Services quick-access grid** → Main Content (public news → **e-GP procurement announcements** → **job openings** → contact CTA). The ITA transparency sections live on `/ita-portal`. Plus a **mobile bottom nav** (all pages, < `lg`) |
| `/ita-portal` | ITA transparency portal | The ITA sections that previously lived on the homepage: assessment-score hero, document-category quick access, the **41-indicator dashboard** (status filter + search), latest documents, disclosure process — reachable from the header's **ITA dropdown** |
| `/eservices` | e-Services hub | LAO menu structure: Citizen / Business / Tracking & Support groups, delivery status badges (online / in-person / hybrid) |
| `/eservices/[slug]` | e-Service guide | e.g. `/eservices/tax-payment` — steps, prerequisites, fees, processing time, required documents, ThaID sign-in (demo placeholder), related services (18 SSG detail pages) |
| `/e-gp` | e-GP hub | Procurement announcements under the e-GP system — newest first, method chips + **date filter** + search, method/budget/deadline cards, each linking to its detail page (reachable from the homepage “view all” link) |
| `/e-gp/[id]` | Notice detail | e.g. `/e-gp/egp-01` — full announcement text, meta sidebar (method, department, budget, dates), notice PDF download, other notices (8 SSG detail pages) |
| `/ita` | ITA documents hub | URL-driven category filter chips (`?category=…`) + search (`?q=…` by title/code/category), result count, empty state — one of three entries in the header **ITA dropdown** |
| — | **Full O1–O41 coverage** | All 41 ITA indicators have a dashboard card **and** a downloadable document (41 mock docs, 82 SSG detail pages) |
| `/ita/[code]` | Document detail | e.g. `/ita/o33` — breadcrumb, meta sidebar, download, related documents + related news (cross-links) |
| `/ita-reports` | ITA report archive | Annual ITA assessment reports with a fiscal-year filter (`?year=`) and direct PDF downloads |
| `/news` | News list | Data-driven category filter chips + **date filter** (`?year=&month=&day=`) + search (`?q=…` by title/category), news cards |
| `/news/[id]` | News article | e.g. `/news/news-01` — breadcrumb, full bilingual body (paragraphs), published/category meta, related news + related documents (cross-links), `NewsArticle` JSON-LD |
| `/notifications` | Notifications | **Web Push** subscription manager (PWA demo) — subscribe/unsubscribe + send a test notification; linked from the footer |
| `/privacy` `/terms` `/cookies` | Policy pages | Dictionary-driven legal pages via the shared `PolicyPage` shell (PDPA / Gov Web 3.0) |
| `/sitemap` | HTML sitemap | Human-readable page listing (main nav, documents, news, legal) — separate from `sitemap.xml` |
| `/login` | Admin sign-in | Better Auth email/password login for the admin tooling (`/admin/theme`, `/admin/settings`); demo mode auto-creates a sample admin account when no DB is configured |
| `/admin/*` | Admin tooling | Theme editor + site settings — guarded by an admin session (redirect to `/login`); intentionally not linked from the public nav or sitemap |
| `/_not-found` | Localized 404 | Generic bilingual "page not found" |
| `/sitemap.xml`, `/robots.txt` | SEO | Auto-generated from the data layer |

The ITA sections (`ItaHero`, `ItaQuickAccess`, `ItaDashboard`, `ItaDocuments`, `ItaProcess`) live in `src/components/ita/` and are composed on `/ita-portal`; the homepage composes `PromoBanner` (full-bleed image hero), `AnnouncementPopup` (once per session), `HomeStats` (gold band), `EServicesPreview` (icon-tile grid), `HomeNews` (tabbed updates), `HomeAnnouncements`, `OpenDataHub` and `ItaCta`. The header, mobile sheet and bottom nav also show a gold **`IndicatorCountBadge`** (the 41-indicator total) on the ITA item.

---

## 📁 Project Structure

```text
src/
├── app/
│   ├── [lang]/
│   │   ├── layout.tsx          # ONLY root layout — <html> & <body>, fonts, SEO metadata, org JSON-LD, init scripts, AND the shared page chrome (DemoBanner, Header, <main id="main">, Footer)
│   │   ├── page.tsx            # Homepage per Standard Homepage Architecture (PromoBanner → AnnouncementPopup → HomeStats → EServicesPreview → HomeNews → OpenDataHub → ItaCta)
│   │   ├── not-found.tsx       # Localized 404
│   │   ├── (ita)/              # URL-ignored route group for the ITA section
│   │   │   ├── ita/
│   │   │   │   ├── page.tsx        # ITA documents hub (category filters)
│   │   │   │   └── [code]/page.tsx # Document detail
│   │   │   ├── ita-portal/
│   │   │   │   └── page.tsx        # ITA transparency portal (score hero, quick access, dashboard, documents, process)
│   │   │   └── ita-reports/
│   │   │       └── page.tsx        # ITA annual-report archive (?year= filter)
│   │   ├── news/
│   │   │   ├── page.tsx        # News list (category + date filters)
│   │   │   └── [id]/page.tsx   # News article detail
│   │   ├── notifications/
│   │   │   └── page.tsx        # Web Push subscription manager (PWA demo)
│   │   ├── eservices/
│   │   │   ├── page.tsx        # e-Services hub (LAO menu groups)
│   │   │   ├── e-gp/page.tsx   # e-GP procurement announcements hub (method + date filters)
│   │   │   ├── e-gp/[id]/page.tsx # e-GP notice detail (meta sidebar, PDF, other notices)
│   │   │   └── [slug]/page.tsx # Service guide (steps, prerequisites, fees, ThaID)
│   │   ├── login/               # Admin sign-in (Better Auth; demo mode auto-creates the admin account)
│   │   ├── admin/
│   │   │   ├── layout.tsx       # Admin guard — redirects to /login without an admin session
│   │   │   ├── theme/page.tsx   # Theme Engine editor
│   │   │   └── settings/page.tsx# Site settings editor
│   │   ├── privacy/  terms/  cookies/   # Legal pages (PolicyPage shell)
│   │   └── sitemap/             # HTML sitemap page
│   ├── actions.ts              # 'use server' actions: Web Push subscribe/unsubscribe/send + demo-admin bootstrap + theme/site-config save (admin-gated)
│   ├── globals.css             # Tailwind v4 + civic design tokens + a11y (font-scale, high-contrast)
│   ├── icon.svg                # Favicon (gold pavilion on navy tile)
│   ├── manifest.ts             # PWA web app manifest (/manifest.webmanifest)
│   ├── robots.ts               # robots.txt route handler
│   └── sitemap.ts              # sitemap.xml route handler
├── components/
│   ├── ui/                     # Shadcn v5 primitives (button, badge, card, tabs, input, sheet)
│   ├── AccessibilityControls.tsx # Text size A−/A/A+ + high contrast ('use client')
│   ├── AnnouncementPopup.tsx   # Once-per-session homepage notice modal — reuses hero slide 1 (WAI-ARIA dialog + focus trap)
│   ├── BottomNav.tsx           # Mobile bottom navigation (< lg; client, pathname active-state)
│   ├── CookieConsent.tsx       # PDPA consent banner + pre-paint hide script ('use client')
│   ├── DateFilter.tsx          # URL-driven year/month/day filter form (server)
│   ├── DemoBanner.tsx          # Demo-mode banner (server)
│   ├── eservices/
│   │   ├── EServiceCard.tsx         # Service card (status badge, fees, processing time)
│   │   ├── EServicesPreview.tsx     # Homepage icon-tile grid (getEServiceIcon + per-category gradients)
│   │   └── ThaIdButton.tsx          # ThaID SSO demo placeholder ('use client')
│   ├── FilterChips.tsx         # Generic URL-driven filter chip row (server)
│   ├── FloatingActions.tsx     # Floating buttons: report shortcut (→ /eservices/requests-complaints) + scroll-to-top (client)
│   ├── Footer.tsx              # Navy footer + site stats + social links + OSM map
│   ├── HomeAnnouncements.tsx   # Homepage Main Content band: e-GP procurement + job openings (two panels)
│   ├── HomeStats.tsx           # Gold stats band under the hero (indicators / documents / downloads / score)
│   ├── Header.tsx              # Sticky header (server) + desktop search box + a11y controls
│   ├── HeaderSheet.tsx         # Client mobile sheet (menu, closes on navigate)
│   ├── InstallPrompt.tsx       # Install-to-home-screen prompt ('use client')
│   ├── Ita*.tsx                # ITA portal sections (ItaHero, ItaQuickAccess, ItaDashboard ['use client' filter + search + #group-* hash tabs], ItaDocuments, ItaProcess) + homepage ItaNews/ItaCta
│   ├── ita/IndicatorCountBadge.tsx # Gold "41" pill on the ITA nav items (aria-hidden)
│   ├── PushNotifications.tsx   # Web Push subscribe/send card ('use client')
│   ├── PwaRegister.tsx         # Service-worker registration, production only ('use client')
│   ├── InlineScript.tsx        # Client pre-paint script helper (silences React script-tag warning)
│   ├── ItaFilterChips.tsx      # ITA category chips built on FilterChips
│   ├── LanguageSwitcher.tsx    # TH/EN toggle ('use client')
│   ├── OrgLogo.tsx             # SVG pavilion organisation mark
│   ├── PageHeader.tsx          # Navy page header with breadcrumb + eyebrow
│   ├── PolicyPage.tsx          # Shared shell for legal pages (dictionary-driven)
│   ├── PromoBanner.tsx         # Homepage hero — full-bleed carousel over hero-*.svg artwork + Main Highlights panel (WCAG play/pause; 'use client')
│   ├── RelatedDocRow.tsx       # Compact ITA-document row for related-documents sections
│   ├── SearchBox.tsx           # Header search ('use client') — segmented docs/news/e-GP target, URL-synced `?q=`, → results
│   └── ThemeToggle.tsx         # Dark-mode toggle ('use client', localStorage + system preference)
├── data/
│   └── mock-data.ts            # Centralized mock dataset (documents, news, indicators, stats, e-services)
├── i18n/
│   ├── config.ts               # locales, defaultLocale, isLocale type guard
│   ├── request.ts              # getDictionary()/getLocale() via next/root-params
│   └── dictionaries/
│       ├── th.json
│       └── en.json
├── lib/
│   ├── accessibility.ts        # A11y storage key, prefs helpers, pre-paint init script
│   ├── auth.ts                 # Better Auth server instance (Postgres adapter via getDb, or in-memory in demo mode)
│   ├── auth-client.ts          # Better Auth browser client (single instance: signIn/signUp/signOut/useSession)
│   ├── auth-guard.ts           # getAdminSession() — server-only admin-session guard for layouts/actions/routes
│   ├── categories.ts           # Category order, type guard, localized labels, code slugs
│   ├── config.ts               # SITE_CONFIG (identity, contact, siteUrl, isDemoMode, social, map)
│   ├── data-service.ts         # Data layer with DB/mock fallback
│   ├── eservices.ts            # EServiceCategory order, type guard, localized labels
│   ├── format.ts               # Locale-aware date formatting (Buddhist Era for Thai)
│   ├── nav-link.ts             # NavLink, getNavLinks(), isNavLinkActive() — shared nav structure & active states
│   ├── nav-url.ts              # NAV_PATHS + navUrl()/siteUrl()/itaDocUrl()/newsItemUrl()/eserviceUrl()/egpUrl()/egpNoticeUrl()/policyUrl() — single source of every site URL
│   ├── search.ts               # matchesQuery()/normalizeSearch() — shared ?q= matching
│   ├── seo.ts                  # buildMetadata(), orgJsonLd(), newsArticleJsonLd()
│   ├── theme.ts                # Theme storage key + pre-paint init script (shared server/client)
│   └── utils.ts                # cn() helper (clsx + tailwind-merge)
├── proxy.ts                    # Locale redirect (Next 16 `proxy` convention)
└── types/
    └── open-ita.ts             # TypeScript domain models
public/
├── downloads/                  # Placeholder PDFs referenced by mock documents
├── images/                     # Generated artwork (event placeholders + hero-*.svg homepage scenes)
├── icons/                      # Generated PWA icons (npm run icons)
├── og-image.png                # Branded Open Graph image (generated, 1200×630)
└── sw.js                       # PWA service worker (offline shell + Web Push)
scripts/
├── generate-hero-images.mjs    # Zero-dependency homepage hero SVG generator
├── generate-og-image.mjs       # Zero-dependency OG image generator
├── generate-pwa-icons.mjs      # PWA icon generator (npm run icons)
├── generate-types.mjs          # Dictionary type generator (npm run types)
└── verify-pwa.mjs              # End-to-end PWA/Web Push verification
```

---

## 🚀 Gov Web 3.0 & Accessibility

The portal follows the **Government Website Standard 3.0** (ETDA/DGA) and the **e-Service Design Guidelines**:

- **Security headers** — HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` set via `next.config.ts` `headers()`.
- **PDPA cookie consent** — a one-time banner (`CookieConsent`) storing the choice in `localStorage`; the site only uses essential storage (theme, text size, consent), no tracking cookies.
- **Accessibility controls** — text size A−/A/A+ (`data-font-scale`, rem-based scaling) and a high-contrast toggle, persisted under `openita-a11y` and applied pre-paint (`AccessibilityControls` + `src/lib/accessibility.ts`).
- **e-Services above the fold** — `EServicesPreview` (bold icon tiles with per-service Lucide icons and per-category gradients via `getEServiceIcon()` / `TILE_GRADIENTS` in `src/lib/eservices.ts`) sits directly under the hero + stats band; each tile links to its service guide, which shows delivery status (online / in-person / hybrid), fees, processing time, prerequisites, steps, and required documents per the LAO menu structure (Citizen / Business / Tracking & Support).
- **Announcement popup** — a once-per-session important-notice dialog (`AnnouncementPopup`) that reuses the hero's first slide copy (single source of truth in the dictionaries); it is a WAI-ARIA `dialog` with a complete Tab focus trap, `inert` background, Esc-to-close and click-outside-to-dismiss.
- **WCAG-minded touches** — touch targets sized for mobile (search/icon buttons `h-10`/`size-10`, small buttons `min-h-9`; the carousel controls are slightly smaller but well spaced), visible focus rings, `prefers-reduced-motion` support, and a promo carousel with explicit Play/Pause controls (auto-play disabled for reduced-motion users).
- **Location map** — footer embeds OpenStreetMap (no API key, no external trackers).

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

`<html>` and `<body>` exist **only** in `src/app/[lang]/layout.tsx`. Do **not** create a root `src/app/layout.tsx` outside `[lang]` — it causes fatal hydration mismatch errors. The layout defines fonts, `generateMetadata`, viewport/themeColor, the skip link, and the `GovernmentOrganization` JSON-LD script. It also renders the **shared page chrome** — `DemoBanner`, `Header`, `<main id="main">` and `Footer` — around `{children}`, so every page returns only its own content (the skip link targets `#main`).

### 3. Locale Redirect via `src/proxy.ts`

Next.js 16 renamed the `middleware` convention to `proxy` (middleware is deprecated). `src/proxy.ts` redirects any unlocalized path to the default locale. The matcher excludes static assets and downloads (`pdf|doc|docx|xls|xlsx|zip`) **and `xml`** so `sitemap.xml` is served directly — keep the exclusion list in sync when adding public assets.

### 4. Data Access Layer & Demo Mode Guard

Never import `mock-data.ts` directly into UI components or pages. Always fetch through `src/lib/data-service.ts`, which switches between the bundled mock dataset and future real queries based on `SITE_CONFIG.isDemoMode`.

### 5. Static Generation

`src/app/[lang]/layout.tsx` exports `generateStaticParams` for `th`/`en`; the ITA, news and e-Service detail pages export their own for every code/id/slug, so all routes prerender as static HTML at build time.

### 6. URL-driven filtering & search

List pages (`/ita`, `/news`) filter via `searchParams` (`?category=…`) using plain links — no client JavaScript required, and filter states are shareable/bookmarkable. The chips are rendered by the shared server component **`FilterChips`** (props: `items` of `{ label, href, count, active }`, `ariaLabel`; the active chip gets `aria-current="page"`). The ITA hub wraps it as **`ItaFilterChips`** with the localized category order/counts, while the news page feeds it data-driven categories directly — reuse `FilterChips` for any new filter UI.

The header search box (client `SearchBox`) navigates to `/{lang}/ita?q=…`, `/{lang}/news?q=…` or `/{lang}/e-gp?q=…` (segmented target); the list pages also match `?q=…` case-insensitively against titles, document codes (`O33`), and category labels via `src/lib/search.ts`. A search query hides the category chips and shows a results banner with a clear-search action.

The search box reads the URL `?q=` via `useSearchParams`, so it **shows the active query** (and re-syncs on submit, back/forward, filter chips, and language switches). It lives in `Header` wrapped in `<Suspense>` with a space-reserving fallback (per the Next 16 `useSearchParams` docs, so static routes stay prerendered); state is keyed by `pathname + ?q=` and resets via remount — no `setState` in effects or render. It also has a segmented documents/news/e-GP toggle (replacing the old `<select>`), Esc-to-clear, and `enterKeyHint="search"` on mobile keyboards.

**Navigation & URL centralization:** every link on the site is built from the single source **`src/lib/nav-url.ts`** — `NAV_PATHS` (home, eservices, ita, ita-portal, ita-reports, e-gp, news, contact) + `navUrl()` for the main nav, and `siteUrl()`, `itaDocUrl()`, `newsItemUrl()`, `eserviceUrl()`, `policyUrl()` for detail/policy pages. Never hardcode `/${lang}/…` strings (the XML `sitemap.ts` and `seo.ts` use the same helpers). The link *structure* lives in **`src/lib/nav-link.ts`** — `NavLink`, `getNavLinks()`, `isNavLinkActive()` — shared by the desktop header, the mobile sheet, the bottom nav, the footer and the sitemap. The **ITA header item is a dropdown** (desktop: radix menu with hover/click/keyboard; mobile sheet: expandable disclosure) containing `/ita` (documents), `/ita-portal` (portal) and `/ita-reports` (reports); the trigger carries a gold **`IndicatorCountBadge`** with the indicator total (41). `isNavLinkActive` keeps the parent highlighted while any child route is active.

### 7. e-Services, accessibility & consent

For the e-Service module, Gov Web 3.0 features and the pre-paint init scripts, see the **Gov Web 3.0 & Accessibility** section above (and `AGENTS.md` §3.8–3.10): e-Service data only via `getEServices()` / `getEServiceBySlug()` / `getRelatedEServices()` / `getEServiceCategoryCounts()` in `data-service.ts`, group order via `src/lib/eservices.ts`, legal pages via the `PolicyPage` shell, and preferences/consent via the `openita-a11y` / `openita-consent` storage keys applied through `InlineScript`.

---

## 🔍 SEO Support

- **Metadata:** every page exports `generateMetadata` built through `src/lib/seo.ts` `buildMetadata()`, which sets `metadataBase`, canonical URL, hreflang alternates (`th`/`en`/`x-default`), Open Graph and Twitter cards (1200×630 `og-image.png`).
- **Structured data:** `GovernmentOrganization` JSON-LD in the root layout; `NewsArticle` JSON-LD on news detail pages.
- **`sitemap.xml`:** `src/app/sitemap.ts` lists all static URLs (home, ITA hub, every document, news list, every article, the e-Services hub and every service guide, and the policy pages) in both locales.
- **HTML sitemap:** the localized `/sitemap` page (`src/app/[lang]/sitemap/page.tsx`) renders a human-readable listing of the main nav, recent documents, news and legal pages — keep it in sync with new routes.
- **`robots.txt`:** `src/app/robots.ts` allows all and points crawlers at the sitemap.
- **Favicon:** `src/app/icon.svg` serves as the app icon.
- **Site URL:** the canonical origin is `SITE_CONFIG.siteUrl` in `src/lib/config.ts` — **replace the placeholder before deploying**.

---

## 🎨 Design System

- **Palette (light):** warm paper background, deep navy ink text, royal blue `--primary`, gold `--gold` accents, soft gold `--accent`.
- **Dark mode:** a navy-based `.dark` palette is defined in `globals.css`. The header **dark-mode toggle** (`ThemeToggle`) persists the choice to `localStorage` (`openita-theme`); an inline pre-paint script in the root layout applies the stored or system preference before first paint (no flash), and a `useSyncExternalStore` keeps multiple toggles in sync.
- **Typography:** Noto Sans Thai for UI/body, Noto Serif Thai for display headings (`font-heading`), Geist Mono for code.
- **Primitives:** shadcn v5 components in `src/components/ui/` (Button, Badge, Card, Tabs, Input, Sheet) with the `radix` base library.
- **Homepage hero:** a full-bleed navy hero — each promo slide renders its own 16:9 SVG scene (`public/images/hero-*.svg`, regenerated with `node scripts/generate-hero-images.mjs`) under a readable navy gradient, with the slide copy and a frosted-glass "Main Highlights" panel on the right; the gold `HomeStats` band sits right below, and the once-per-session `AnnouncementPopup` reuses the first slide's copy.
- **Responsive & adaptive:** mobile-first breakpoints across every section — the sticky header is a compact `h-14` row on phones with a dedicated search row below `lg`; the ITA dashboard tabs scroll horizontally on small screens (`snap-x`, scrollbar hidden via the `no-scrollbar` utility in `globals.css`); `/ita` archive rows stack their download button under the text on phones; long breadcrumb titles truncate below `sm` (`max-w-[13rem] truncate sm:max-w-none`); hero/section spacing tightens below `sm` (`py-16 sm:py-20 lg:py-24`, hero `gap-10 sm:gap-14`). A **mobile bottom nav** (`BottomNav`, mounted in the root layout) shows the main links below `lg` — fixed to the bottom with `pb-safe` for the home indicator, pathname-based active state, and the footer reserves its height (`pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))]`). A **floating action group** (`FloatingActions`, mounted in the layout) adds a persistent red "report" shortcut (→ `/eservices/requests-complaints`, the General Requests & Complaints e-Service) plus a scroll-to-top button that appears after ~300px — it clears the bottom nav on mobile via the same `env(safe-area-inset-bottom)` clearance, and honours `prefers-reduced-motion` for its smooth scroll. The **cookie-consent banner** floats above the bottom nav on phones with the same clearance. Touch targets follow the ~44px guideline (`h-10`/`size-10` search & icon buttons, `min-h-9` small buttons). A global `prefers-reduced-motion` block in `globals.css` neutralizes decorative transitions, hover lifts and smooth scrolling when the OS setting is on (WCAG 2.1 SC 2.3.3).

---

## 🏷️ ITA Compliance (O1–O41)

The mock dataset covers **all 41 ITA indicators (O1–O41)** across the four bands below — every indicator appears on the `/ita-portal` dashboard (status + score) and has a downloadable document on `/ita`. Indicator names/statuses/scores are placeholder data (demo mode); replace them with the current-year NACC manual wording when deploying:

| Range | Category | Description |
| --- | --- | --- |
| O1–O9 | Basic info & policies | Structure, executives, development plan, financial reports |
| O10–O17 | Procurement | Procurement plans, estimated prices, procurement results |
| O18–O26 | HR & operations | Staffing, personnel, work manual, risk management |
| O27–O41 | Integrity & anti-corruption | Anti-corruption practice, ITA report, whistleblowing, ethics (O41) |

> **Planned upgrade — ITA O1–O41 disclosure portal:** reorganize the 41 indicators into an **8-category** structure with a searchable, responsive sidebar navigation (readiness dots per indicator), dynamic `/ita/[code]` routes, an RBAC document-approval workflow (Better Auth) scoped per department, and document versioning + audit trail for government compliance. See the planning documents: **[`docs/en/ita-indicators-plan.md`](docs/en/ita-indicators-plan.md)** (English) and **[`docs/th/ita-indicators-plan.md`](docs/th/ita-indicators-plan.md)** (ไทย).

---

## 📦 Data Models

> **Full schema reference:** every domain type (`src/types/open-ita.ts`) and the complete mock dataset (`src/data/mock-data.ts`) — field-by-field shapes, dataset counts and the O1–O41 invariants — are documented in **[`DATA_SCHEMA.md`](./DATA_SCHEMA.md)**.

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

export interface ProcurementNotice {
  id: string;
  title: LocalizedText;
  refNo: LocalizedText;   // announcement reference, e.g. "ฉ. 12/2569"
  method: LocalizedText;  // e.g. "ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)"
  department: LocalizedText; // owning division
  budget: LocalizedText;  // approved budget
  description: LocalizedText; // detail-page introduction (paragraphs split on blank lines)
  publishDate: string;    // ISO YYYY-MM-DD
  deadline?: string;      // bid submission deadline (optional)
  fileUrl: string;
  fileSize: string;
}

export interface JobOpening {
  id: string;
  title: LocalizedText;
  department: LocalizedText;
  type: LocalizedText;    // employment type, e.g. "พนักงานจ้างตามภารกิจ"
  publishDate: string;    // ISO YYYY-MM-DD
  deadline: string;       // application deadline
  fileUrl?: string;
  fileSize?: string;
}
```

`NewsItem.body` holds the full bilingual article text — the `/news/[id]` page splits it on blank lines into paragraphs (and feeds the `NewsArticle` JSON-LD), while `excerpt` is shown on list cards and the homepage. Detail pages cross-link content: `/ita/[code]` shows related news and `/news/[id]` shows related documents (matched via a document-category ↔ news-category map in `data-service.ts`). The `/ita` page renders an **archive section** of `ArchiveReport`s (annual ITA assessment reports, newest fiscal year first, direct PDF downloads). Also defined: `ItaIndicator` (code, title, group, status, score), `ItaStatus`, `ItaGroup`, `OrgStats`, `ProcurementNotice` and `JobOpening`. **Job announcements (`ประกาศรับสมัครงาน`) are `NewsItem`s under the `ประชาสัมพันธ์` category** — they appear at `/news?category=ประชาสัมพันธ์` with a downloadable PDF (`fileUrl`/`fileSize`) on the detail page, and the homepage jobs panel in `HomeAnnouncements` derives from the same items via `getJobOpenings()` in `data-service.ts`. The `/e-gp` hub + detail pages are fed by `getProcurementNotices()` / `getProcurementNoticeById()` / `getRelatedProcurementNotices()`.

**e-Services** follow the LAO e-Service menu structure (Citizen / Business / Tracking & Support):

```typescript
export type EServiceCategory = "citizen" | "business" | "tracking";
export type EServiceStatus = "online" | "inperson" | "hybrid";

export interface EService {
  id: string;                 // e.g. "es-01"
  slug: string;               // URL slug, e.g. "tax-payment"
  title: LocalizedText;
  shortDesc: LocalizedText;   // card / preview summary
  description: LocalizedText; // detail-page introduction
  category: EServiceCategory;
  status: EServiceStatus;     // drives the status badge
  audience: LocalizedText;
  fees: LocalizedText;
  processingTime: LocalizedText;
  prerequisites: LocalizedText[];
  steps: { title: LocalizedText; desc: LocalizedText }[];
  documents: LocalizedText[];
  thaId: boolean;             // supports ThaID national digital-ID sign-in
}
```

Services are fetched only via `getEServices()`, `getEServiceBySlug()`, `getRelatedEServices()` and `getEServiceCategoryCounts()` in `data-service.ts`; group order and localized labels come from `src/lib/eservices.ts`. The **ThaID sign-in button is a demo placeholder** — the real national digital ID OAuth flow is on the roadmap (Better Auth).

---

## 🧪 Demo Mode

With `SITE_CONFIG.isDemoMode = true` the site renders the bundled mock dataset and shows a demo banner. Placeholder PDF files under `public/downloads/` make the download buttons functional.

---

## 🗓️ Roadmap

- **Full ITA O1–O41 disclosure portal** — 8-category structure, searchable sidebar navigation with per-indicator readiness dots, and dynamic `/ita/[code]` routes (plan: `docs/en/ita-indicators-plan.md`)
- **ITA document approval workflow** — Better Auth RBAC (officer / director / ITA coordinator / super admin) with department-scoped permissions, document versioning and audit trail (plan: `docs/en/ita-indicators-plan.md`)
- Real **ThaID** (national digital ID) OAuth integration (Better Auth — email/password admin auth is live; OAuth providers are a next step)
- Persist Web Push subscriptions in Postgres (demo mode keeps them in server memory) — the send action is already gated behind admin auth
- e-GP integration with the real national system (the announcement hub + detail pages already ship in demo mode)
- Complaints / whistleblowing channel
- Open government data (open data portal / API) integration
- Server-side session handling & timed forms (adjustable timing) if interactive services are added

---

## 🤖 AI Agent Integration

* **`AGENTS.md`** — Architecture constraints and coding standards for AI assistants (Cursor, Claude Code, etc.). Note: the `nextjs-agent-rules` block at the top of `AGENTS.md` is auto-managed by `next dev`; project-specific rules live below it.
