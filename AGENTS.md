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
* **Current scope:** a statically-generated localized portal (`/th`, `/en`) with a homepage (Gov Web 3.0 Standard Homepage Architecture: hero/first-fold promo carousel + e-Services quick access, main-content news, **e-GP procurement announcements and job openings**), an **ITA transparency portal** (`/ita-portal`), an ITA documents hub (`/ita` + `/ita/[code]`), an ITA annual-report archive (`/ita-reports`), a news section (`/news` + `/news/[id]`), an **e-Services module** (`/eservices` + `/eservices/[slug]`) with an **e-GP procurement hub** (`/e-gp` + `/e-gp/[id]`), a **Web Push notifications page** (`/notifications`), policy pages (`/privacy`, `/terms`, `/cookies`) and an HTML sitemap page (`/sitemap`), a localized 404, Gov Web 3.0 compliance (security headers, PDPA cookie consent, accessibility controls), built-in SEO, and a **PWA** (installable app shell + Web Push).
* **ITA 41 coverage:** the mock dataset must always include **all 41 indicators (O1–O41)** — one `ItaIndicator` (dashboard) **and** one `ItaDocument` per code across the four groups (`basic` O1–O9, `procurement` O10–O17, `hr` O18–O26, `integrity` O27–O41). When editing `mock-data.ts`, keep every O-code present in both arrays and add the matching placeholder PDF under `public/downloads/` (copy an existing one) — the `/ita` list, homepage dashboard counts, `getCategoryCounts`, the sitemap and the SSG detail pages all derive from these arrays.
* **Stack:** Next.js 16.3 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS v4, Shadcn UI v5 (`radix` base, Nova preset), Lucide React.

## 2. Essential Commands

```bash
npm run dev      # Development server (http://localhost:3000 → /th)
npm run build    # Type-check + production build (runs `next build`)
npm run start    # Serve the production build
npm run lint     # ESLint
npm run types    # Regenerate src/i18n/dictionaries/index.ts from en.json (run after editing dictionaries)
npm run icons    # Regenerate the PWA icon set in public/icons/ (scripts/generate-pwa-icons.mjs)
npm run diagrams # Render the DATA_SCHEMA.md ER diagrams (docs/diagrams/*.mmd → SVG+PNG via mermaid-cli + installed Chrome; scripts/render-diagrams.mjs)
npm run validate:data  # Validate src/data/mock-data.ts against mock-data.schema.json + DATA_SCHEMA.md invariants (O1–O41 coverage, stats, placeholder PDFs; scripts/validate-mock-data.mjs)
npm run screenshots  # Capture key pages as PNGs (desktop + mobile) via installed Chrome/Edge — needs a running server: `npm run build && npm run start` first; BASE_URL=/LOCALE=/PW_CHANNEL= env vars override host, locale and browser channel
node scripts/verify-pwa.mjs   # End-to-end PWA/Web Push verification (needs `npm run build` + `npm run start`)
```

**Playwright (screenshot automation):** `@playwright/test` is installed but **no bundled browsers** — it launches the machine's installed Google Chrome (`PW_CHANNEL=msedge` for Microsoft Edge), so `npx playwright install` is never needed. Screenshots: `node scripts/screenshots.mjs` writes `screenshots/<page>-{desktop,mobile}.png` (git-ignored). `playwright.config.ts` supports future e2e tests in `e2e/` with `npx playwright test`; keep `PW_CHANNEL`/`BASE_URL` env conventions consistent.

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
* The layout also renders the **shared page chrome** — `DemoBanner`, `Header`, `<main id="main" className="flex-1">` and `Footer` — around `{children}`. Pages return only their own content (the skip link targets `#main`). Keep the chrome here when adding new pages — do not re-mount it per page.

### 3.3 Locale redirect via `src/proxy.ts` (not middleware)

* Next.js 16 renamed `middleware` → `proxy`; `middleware.ts` is **deprecated**. Keep the redirect logic in `src/proxy.ts`.
* The matcher must exclude static assets **including downloads** (`pdf|doc|docx|xls|xlsx|zip`) or `public/downloads/*` files get redirected instead of served.

### 3.4 Data layer & Demo Mode guard

* All data access goes through **`src/lib/data-service.ts`**.
* ❌ Never import `src/data/mock-data.ts` into UI components or pages.
* `data-service.ts` inspects `SITE_CONFIG.isDemoMode` to switch between mock data and future real queries. Do not remove or bypass that guard.

### 3.5 Static generation

* `src/app/[lang]/layout.tsx` exports `generateStaticParams()` for `th`/`en`; the ITA (`/ita/[code]`), news (`/news/[id]`), e-Service (`/eservices/[slug]`) and e-GP (`/e-gp/[id]`) detail pages export their own — keep them so every route prerenders as static HTML.

### 3.6 URL-driven filtering & search

* List pages (`/ita`, `/news`) filter via `searchParams` (`?category=…`) using **plain links** (no client JS) — filter states are shareable. `searchParams` is a Promise in Next 16 and must be awaited; values are already URL-decoded.
* Filter chips are rendered by the shared server component **`FilterChips`** (`src/components/FilterChips.tsx`) — props `items: { label, href, count, active }[]`, `ariaLabel`, optional `className`; the active chip carries `aria-current="page"`. **`ItaFilterChips`** wraps it with the ITA category order + localized labels/counts; the news page passes data-driven categories directly. Reuse `FilterChips` for any new filter UI — do not hand-roll chip markup.
* Date filters (year/month/day) use the shared server component **`DateFilter`** (`src/components/DateFilter.tsx`) — a plain GET form `?year=&month=&day=` with options cascading from the dataset (months within the selected year, days within the year+month), Buddhist-Era year labels for Thai, and `preserve` hidden inputs to keep `?category=`/`?q=`. Wired into `/news`, `/e-gp` and `/ita`, all using the collapsible `<details>` variant so the filter never competes with the category/method chips row; reuse it (or its param-validation pattern) for any new dated list.
* The header **`SearchBox`** (`'use client'`, in `src/components/SearchBox.tsx`) navigates to `/{lang}/ita?q=…`, `/{lang}/news?q=…` or `/{lang}/e-gp?q=…` (segmented target). The `/ita`, `/news` and `/e-gp` list pages match `?q=…` case-insensitively against titles, document codes (`O33`) and category labels via `src/lib/search.ts` (`matchesQuery`). A query hides the category chips and shows a search-results banner with a clear action.
* `SearchBox` reads the URL query via **`useSearchParams`** — it must stay wrapped in a `<Suspense>` boundary (with a space-reserving fallback) wherever it is rendered, or static routes bail out of prerendering. State (query + target) is keyed by `pathname + ?q=` on an inner component and resets by **remount** — never sync URL→state with `setState` in effects or during render (fails the `react-hooks/set-state-*` lint rules). It uses a segmented documents/news/e-GP toggle (`aria-pressed`), Esc-to-clear, and `enterKeyHint="search"`; the `×` button also drops an active `?q=` from the URL. The Header renders **two** instances: a desktop pill (`hidden w-64 lg:flex xl:w-80`) and a full-width mobile row (`lg:hidden`) — both inside their own Suspense boundary.
* **Navigation & URL centralization:** all links are built from the single source **`src/lib/nav-url.ts`** — `NAV_PATHS` (`home`, `eservices`, `ita`, `itaPortal`, `itaReports`, `egp`, `news`, `gallery`, `contact`) + `navUrl(key, lang)`, plus `siteUrl()`, `itaDocUrl()`, `newsItemUrl()`, `eserviceUrl()`, `egpUrl()`, `egpNoticeUrl()` and `policyUrl()` for detail/policy pages. ❌ Never hardcode `/${lang}/…` strings in components or pages — the XML `sitemap.ts` and `seo.ts` (canonical/JSON-LD) use the same helpers. The link *structure* lives in **`src/lib/nav-link.ts`** — `NavLink`, `getNavLinks()`, `isNavLinkActive()` — shared by the desktop header, the mobile sheet, the bottom nav, the footer and the sitemap.
* **ITA header dropdown:** the ITA nav entry carries `children` (`/ita-portal` portal, `/ita` documents, `/ita-reports` reports). The ITA trigger shows the indicator total (`41`) in a gold **`IndicatorCountBadge`** pill — also on the mobile sheet and the bottom nav; the count comes from `getOrgStats().indicatorsTotal`, resolved once in the root layout and passed down. Desktop **`HeaderNav`** renders the dropdown as a radix `DropdownMenu` (click to open, Esc/outside click to close, arrow keys to navigate, `sideOffset={0}` so the menu stays flush with the trigger); the mobile sheet renders it as an expandable disclosure; `BottomNav` and `Footer` flatten the children; the sitemap lists all entries. Keep the ITA entries in sync with `NAV_PATHS`.
* **Active nav states:** desktop nav (**`HeaderNav`**, `'use client'`, `src/components/HeaderNav.tsx`), the mobile sheet and the bottom nav all share **`isNavLinkActive()`** in `src/lib/nav-link.ts` (exact path or child path; home link matches only the exact locale root; `#` anchors never highlight; a parent with `children` highlights when any child route is active, so ITA stays lit on `/ita`, `/ita/o33` and `/ita-portal`) and set `aria-current="page"` on the active link. Reuse it for any new nav — do not hand-roll pathname matching.
* Mobile: the sheet lives in the client `src/components/HeaderSheet.tsx` (so it can close after `router.push`); keep it client — the header itself stays a server component. The ITA portal dashboard (`ItaDashboard`) is also `'use client'` with its own **client-side status filter + indicator search** (see §5).

### 3.7 SEO

* Every page exports `generateMetadata` built through **`src/lib/seo.ts`** `buildMetadata()` — sets canonical URL, hreflang alternates (`th`/`en`/`x-default`), Open Graph and Twitter cards.
* The canonical origin is `SITE_CONFIG.siteUrl` (placeholder — change before deploying).
* JSON-LD: `GovernmentOrganization` lives in the root layout; `NewsArticle` on news detail pages.
* `src/app/sitemap.ts` lists **all** static URLs (including every e-Service detail page, the e-GP hub + every notice, and the policy pages) — add new routes there. `src/app/robots.ts` references it.
* When adding public assets, keep the `src/proxy.ts` matcher exclusion list in sync (it must exclude `xml` so `sitemap.xml` is served directly, plus `js`/`webmanifest` for the PWA service worker and manifest).
* Regenerate `public/og-image.png` with `node scripts/generate-og-image.mjs` if the brand changes.
* Regenerate the PWA icon set in `public/icons/` with `npm run icons` (`scripts/generate-pwa-icons.mjs`) if the brand changes — keep `public/sw.js` PRECACHE_URLS in sync with the generated files.

### 3.8 e-Services module (LAO menu structure)

* The e-Services module implements the LAO e-Service menu: three groups — `citizen` (Citizen Services), `business` (Business Services), `tracking` (Tracking & Support) — defined in **`src/lib/eservices.ts`** (`ESERVICE_CATEGORY_ORDER`, `isEServiceCategory`, `eserviceCategoryLabel`). Always use that module for ordering/labels; never hand-roll category lists.
* Data: `mockEServices` in `src/data/mock-data.ts` (9 services, ids `es-01`–`es-09`) fetched only via `getEServices()`, `getEServiceBySlug()`, `getRelatedEServices()`, `getEServiceCategoryCounts()` in `data-service.ts`. Keep at least one service per category so no group renders empty.
* Every service carries a delivery status (`online` | `inperson` | `hybrid`), `fees`, `processingTime`, `prerequisites`, `steps` and `documents` (all `LocalizedText`) — rendered as status badges/cards on `/eservices` and as guidance sections on `/eservices/[slug]`.
* **`ThaIdButton`** (`src/components/eservices/ThaIdButton.tsx`) is a **demo placeholder** for national digital ID SSO (e-Service guideline #4) — it toggles an explanatory notice. The real ThaID OAuth flow is not implemented; the planned Better Auth architecture is on the roadmap (see `README.md`).
* Service UI strings (status labels, `sso`, etc.) live in the `eservices` dictionary block — add to **both** `th.json` and `en.json`.
* The homepage renders the e-Services quick-access grid (`EServicesPreview`) directly under the hero/stats band to keep services above the fold (e-Service Design Guideline #1). It shows the `POPULAR_ESERVICE_SLUGS` as bold icon tiles — a per-service Lucide icon via `getEServiceIcon()` and a gradient color block per category (`TILE_GRADIENTS`), all defined in `src/lib/eservices.ts`.
* **e-GP procurement hub:** `/e-gp` lists all `ProcurementNotice`s (newest first) and `/e-gp/[id]` is the notice detail page. Data only via `getProcurementNotices()` / `getProcurementNoticeById()` / `getRelatedProcurementNotices()`; URLs via `egpUrl()` / `egpNoticeUrl()` in `nav-url.ts`. The homepage announcements band links here (its “view all” action and per-notice titles). Keep mock notices — and their placeholder PDFs in `public/downloads/` — in sync.
* **Job announcements** (`ประกาศรับสมัครงาน`) are `NewsItem`s in the `ประชาสัมพันธ์` category — they appear at `/news?category=ประชาสัมพันธ์` (list + detail pages, with a downloadable PDF via `fileUrl`/`fileSize` on the detail page), and the homepage jobs panel derives from the same items through `getJobOpenings()` — never a separate dataset. Keep their `job-*.pdf` placeholders in `public/downloads/` in sync with the news items. The homepage hero's 4th promo slide (`dict.promo.slides[3]`, hero-4.svg) also deep-links to this filtered list in both locales — its `href` hardcodes the localized category label (th: `ประชาสัมพันธ์`, en: `Public%20notice`), so only rename the category in `mock-data.ts` together with the dictionaries or the CTA silently shows an empty list.

### 3.9 Gov Web 3.0: security headers & policy pages

* `next.config.ts` ships `headers()` with Gov Web 3.0 security headers (HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`). Keep them when touching the config; only add new headers if you understand the trade-offs.
* Legal pages (`/privacy`, `/terms`, `/cookies`) are dictionary-driven and share the server shell **`PolicyPage`** (`src/components/PolicyPage.tsx`) — props: `crumbs`, `eyebrow`, `title`, `subtitle`, `intro?`, `sections: { title, body, bullets? }[]`. Do not hand-roll a separate layout for each policy page.
* The `/sitemap` page (`src/app/[lang]/sitemap/page.tsx`) renders a human-readable HTML sitemap from `getNavLinks()` (`src/lib/nav-link.ts`) + the data layer — don't confuse it with `src/app/sitemap.ts` (the XML route). Keep both in sync with new routes.
* Footer policy links come from the `footer` dictionary block (`sitemap`, `privacy`, `terms`, `cookies`).

### 3.10 Accessibility & cookie consent (pre-paint init scripts)

* Accessibility preferences (text size `sm|md|lg` + high contrast) are stored under `A11Y_STORAGE_KEY` (`openita-a11y`) in `localStorage` and applied to `<html>` via `data-font-scale` + `.high-contrast`. Shared logic lives in **`src/lib/accessibility.ts`** (`readA11yPrefs`, `applyA11yPrefs`, `persistA11yPrefs`, `a11yInitScript`). The layout renders `a11yInitScript` pre-paint (via `InlineScript`) and the client **`AccessibilityControls`** mutates prefs through `persistA11yPrefs` only. It is mounted in three places: the header utility bar (lg+), the footer utility bar and the mobile sheet. On navy surfaces (footer) pass `variant="navy"`; the same `variant` prop exists on `ThemeToggle` and `LanguageSwitcher` for the footer utility bar.
* Cookie consent (Gov Web 3.0 / PDPA): **`CookieConsent`** (`src/components/CookieConsent.tsx`) stores the choice under `CONSENT_STORAGE_KEY` (`openita-consent`) and is hidden pre-paint by `consentInitScript` when a choice exists. It's rendered once in the root layout. The site only stores essential preferences (theme, text size, consent) — no tracking cookies.
* Both follow the theme pattern: pre-paint script in `<head>` via `InlineScript` + `useSyncExternalStore` on the client. Never use `useState`-in-`useEffect` syncing (fails `react-hooks/set-state-in-effect`). Don't rename the storage keys or the banner `id` (`openita-consent-banner`) without updating the matching init script.

### 3.11 PWA & Web Push notifications

* **Manifest:** `src/app/manifest.ts` serves `/manifest.webmanifest` (linked from the layout via `metadata.manifest`) — single static manifest for both locales, `start_url` at the default locale, theme/background matching the design tokens. Icon set lives in `public/icons/` (regenerate with `npm run icons`).
* **Service worker:** `public/sw.js` — precaches the locale roots + manifest + icons (network-first navigations, stale-while-revalidate assets) and handles `push` / `notificationclick` events. `next.config.ts` forces `Cache-Control: no-store` for `/sw.js` so updates propagate; `src/proxy.ts` excludes `js`/`webmanifest` from the locale redirect. **`PwaRegister`** (client, mounted in the layout) registers it in production only.
* **Install prompt:** `InstallPrompt` (client) reacts to `beforeinstallprompt` (Android/Chromium “Install app” button) and shows iOS Share → Add to Home Screen instructions; dismissed state persists under `openita-install-dismissed`. Rendered only after hydration via a `useSyncExternalStore` “hidden” server snapshot (no init script, no mismatch).
* **Web Push:** `PushNotifications` (client, on `/notifications`) subscribes via the Push API with the `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and calls the server actions in `src/app/actions.ts` (`subscribeUser`/`unsubscribeUser`/`sendNotification` — `web-push`). Subscriptions live in an in-memory Map (demo) — swap for a DB table in production. `sendNotification` is **admin-only** (`getAdminSession()` in `src/lib/auth-guard.ts` — requires a signed-in Better Auth session with role `admin`) and additionally gated by `SITE_CONFIG.isDemoMode` until a dedicated admin endpoint exists.
* **VAPID keys** go in `.env`/`.env.local` (`NEXT_PUBLIC_VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` + `VAPID_SUBJECT`); generate with `npx web-push generate-vapid-keys`. Without the public key the push card renders the “not supported” state.
* The notifications page is linked from the footer quick links and the HTML sitemap; add it to `src/app/sitemap.ts` (done) if you add more PWA pages.

## 4. Directory Structure Map

```text
src/
├── app/
│   ├── [lang]/
│   │   ├── layout.tsx     # ONLY root layout — <html>, <body>, fonts, metadata, org JSON-LD, theme/a11y/consent init scripts + shared page chrome (DemoBanner, Header, <main>, Footer)
│   │   ├── page.tsx       # Homepage per Standard Homepage Architecture (PromoBanner → EServicesPreview → ItaNews → HomeAnnouncements → ItaCta)
│   │   ├── not-found.tsx  # Localized 404
│   │   ├── (ita)/
│   │   │   ├── ita/
│   │   │   │   ├── page.tsx        # ITA documents hub (category filters)
│   │   │   │   └── [code]/page.tsx # Document detail + related docs
│   │   │   ├── ita-portal/
│   │   │   │   └── page.tsx   # ITA transparency portal (hero score, quick access, 41-indicator dashboard, documents, process)
│   │   │   └── ita-reports/
│   │   │       └── page.tsx   # ITA annual-report archive (?year= fiscal-year filter form)
│   │   ├── news/
│   │   │   ├── page.tsx        # News list (category + date filters, search)
│   │   │   └── [id]/page.tsx   # News article + NewsArticle JSON-LD
│   │   ├── gallery/
│   │   │   └── page.tsx        # Event photo gallery (albums from news items with media)
│   │   ├── notifications/
│   │   │   └── page.tsx        # Web Push subscription manager (PWA demo)
│   │   ├── eservices/
│   │   │   ├── page.tsx        # e-Services hub (LAO menu groups: citizen/business/tracking)
│   │   │   ├── e-gp/page.tsx        # e-GP procurement announcements hub
│   │   │   ├── e-gp/[id]/page.tsx   # e-GP notice detail (meta sidebar, PDF, other notices)
│   │   │   └── [slug]/page.tsx # Service guide: steps, prerequisites, fees, ThaID button
│   │   ├── privacy/
│   │   │   └── page.tsx        # Privacy policy (PolicyPage shell)
│   │   ├── terms/
│   │   │   └── page.tsx        # Terms of use (PolicyPage shell)
│   │   ├── cookies/
│   │   │   └── page.tsx        # Cookie policy (PolicyPage shell)
│   │   └── sitemap/
│   │       └── page.tsx        # Human-readable HTML sitemap
│   ├── actions.ts         # 'use server' actions: Web Push subscribe/unsubscribe/send (demo in-memory store)
│   ├── globals.css        # Tailwind v4 + civic design tokens + a11y (font-scale, high-contrast)
│   ├── icon.svg           # Favicon
│   ├── manifest.ts        # PWA web app manifest (/manifest.webmanifest)
│   ├── robots.ts          # robots.txt
│   └── sitemap.ts         # sitemap.xml (all static URLs)
├── components/
│   ├── ui/                # Shadcn v5 primitives (button, badge, card, tabs, input, sheet)
│   ├── AccessibilityControls.tsx # Text size A−/A/A+ + high contrast ('use client', localStorage)
│   ├── AnnouncementPopup.tsx # Once-per-session important-notice modal — reuses hero slide 1 (single source of truth; 'use client', WAI-ARIA dialog + focus trap)
│   ├── BottomNav.tsx      # Mobile bottom navigation (< lg; client, pathname active-state)
│   ├── CookieConsent.tsx  # PDPA consent banner + consentInitScript ('use client')
│   ├── DemoBanner.tsx     # Demo-mode banner (server)
│   ├── eservices/
│   │   ├── EServiceCard.tsx     # e-Service card with status badge + fees/time meta
│   │   ├── EServicesPreview.tsx # Homepage quick-access grid (above the fold)
│   │   └── ThaIdButton.tsx      # ThaID SSO demo placeholder ('use client')
│   ├── DateFilter.tsx     # URL-driven day/month/year filter form (?year=&month=&day=; server)
│   ├── FilterChips.tsx    # Generic URL-driven filter chip row (server)
│   ├── FloatingActions.tsx # Floating buttons: report shortcut (→ /eservices/requests-complaints) + scroll-to-top (client)
│   ├── Footer.tsx         # Navy footer + utility bar + stats strip + social + map (server)
│   ├── HomeAnnouncements.tsx # Homepage e-GP + job openings band (Main Content; two panels)
│   ├── HomeStats.tsx      # Gold stats band right under the hero (getOrgStats; server)
│   ├── InstallPrompt.tsx  # Install-to-home-screen prompt (beforeinstallprompt / iOS hint; 'use client')
│   ├── PushNotifications.tsx # Web Push subscribe/unsubscribe/send-test card ('use client')
│   ├── PwaRegister.tsx    # Service-worker registration (production only, renders nothing; 'use client')
│   ├── Header.tsx         # Two-tier sticky header: utility bar (lg+) + brand/nav/search + mobile search row (server)
│   ├── HeaderNav.tsx      # Desktop nav (lg+; 'use client', active state via isNavLinkActive)
│   ├── HeaderSheet.tsx    # Client mobile sheet (menu; closes on navigate)
│   ├── Ita*.tsx           # ITA portal sections (ItaHero, ItaQuickAccess, ItaDashboard ['use client' status filter + search + #group-* hash tabs], ItaDocuments, ItaProcess) + homepage ItaNews/ItaCta
│   ├── ita/IndicatorCountBadge.tsx # Gold "41" pill for the ITA nav items (aria-hidden)
│   ├── InlineScript.tsx   # Client pre-paint script helper (avoids React script-tag warning)
│   ├── ItaFilterChips.tsx # ITA category chips (built on FilterChips)
│   ├── LanguageSwitcher.tsx # TH/EN toggle ('use client'; `variant="navy"` for footer)
│   ├── OrgLogo.tsx        # SVG organisation mark
│   ├── PageHeader.tsx     # Navy page header (breadcrumb + eyebrow)
│   ├── PolicyPage.tsx     # Shared shell for legal pages (dictionary-driven)
│   ├── PromoBanner.tsx    # Homepage hero — full-bleed image carousel (hero-*.svg) + Main Highlights panel, WCAG play/pause ('use client')
│   ├── RelatedDocRow.tsx  # Compact ITA-document row for related-documents sections
│   ├── SearchBox.tsx      # Site search ('use client') — segmented target, URL-synced `?q=`; desktop pill + mobile row
│   ├── sections/          # Theme Engine corporate homepage blocks (Phase 4): FeaturesSection, TestimonialsSection, PricingSection, ContactMapSection (server; content via getCorporateContent())
│   └── ThemeToggle.tsx    # Dark-mode toggle ('use client', localStorage + system pref; `variant="navy"` for footer)
├── data/
│   └── mock-data.ts       # Mock documents, news (with body), indicators, stats, e-services
├── i18n/
│   ├── config.ts          # locales, defaultLocale, isLocale
│   ├── request.ts         # getDictionary(), getLocale()
│   └── dictionaries/      # th.json, en.json
├── lib/
│   ├── accessibility.ts   # A11y storage key, prefs helpers, a11yInitScript (shared server/client)
│   ├── categories.ts      # Category order, guard, labels, code slugs
│   ├── config.ts          # SITE_CONFIG (identity, contact, siteUrl, isDemoMode, social, map)
│   ├── data-service.ts    # Data layer with DB/mock fallback
│   ├── eservices.ts       # EServiceCategory order, guard, localized labels
│   ├── format.ts          # formatDate() — Buddhist Era for Thai
│   ├── nav-link.ts        # NavLink, getNavLinks(), isNavLinkActive() — shared nav structure & active states
│   ├── nav-url.ts         # NAV_PATHS + navUrl()/siteUrl()/itaDocUrl()/newsItemUrl()/eserviceUrl()/egpUrl()/egpNoticeUrl()/policyUrl() — single source of every site URL
│   ├── search.ts          # matchesQuery()/normalizeSearch() — shared ?q= matching
│   ├── seo.ts             # buildMetadata(), orgJsonLd(), newsArticleJsonLd()
│   ├── theme.ts           # Theme storage key + pre-paint init script (shared server/client)
│   └── utils.ts           # cn() helper
├── proxy.ts               # Locale redirect (Next 16 proxy convention)
└── types/
    └── open-ita.ts        # Domain models (incl. EService)
public/
├── downloads/             # Placeholder PDFs for mock documents
├── images/                # Generated artwork (event placeholders + hero-*.svg homepage scenes)
├── icons/                 # Generated PWA icons (npm run icons)
├── og-image.png           # Open Graph image (generated)
└── sw.js                  # PWA service worker (offline shell + Web Push)
scripts/
├── generate-hero-images.mjs # Zero-dependency homepage hero SVG generator (node scripts/generate-hero-images.mjs)
├── generate-og-image.mjs  # Zero-dependency OG image generator
├── generate-pwa-icons.mjs # Zero-dependency PWA icon generator (npm run icons)
├── generate-types.mjs     # Dictionary type generator (npm run types)
├── validate-mock-data.mjs # Mock-dataset schema + invariant validation (npm run validate:data; also wired into CI)
└── verify-pwa.mjs         # End-to-end PWA/Web Push verification against `npm run start`
```

## 5. Design System

* Use the existing tokens from `src/app/globals.css`: `--primary` (royal blue), `--gold`, `--navy`, `--background` (warm paper). Accent utilities: `text-gold`, `bg-navy`, `bg-primary`, `font-heading`.
* Fonts: Noto Sans Thai (body), Noto Serif Thai (headings via `font-heading`), Geist Mono — all defined in the root layout.
* Prefer shadcn v5 primitives (`@/components/ui/*`) + Lucide icons (`lucide-react`).
* **Responsive & adaptive:** build mobile-first with Tailwind breakpoints. Conventions: the **two-tier header** stacks as `h-11` utility bar (lg+, a11y/theme/language) + `h-14`/`h-16` main bar + a full-width search row on mobile (`lg:hidden`) — anchored sections use `scroll-mt-28` so nav/hero anchors clear the taller sticky header (update it if the header height changes); horizontally-scrollable tab lists use `no-scrollbar snap-x` with `snap-start` triggers (the `no-scrollbar` utility is defined in `globals.css`); rows with a trailing action (e.g. the `/ita` archive rows) stack on phones (`flex-col sm:flex-row`, button `w-full sm:w-auto`); long breadcrumb titles truncate below `sm` (`max-w-[13rem] truncate sm:max-w-none`); section padding is `py-16 sm:py-20 lg:py-24`. The **mobile bottom nav** (`src/components/BottomNav.tsx`) is mounted once in the root layout — it's `fixed bottom-0 z-40 lg:hidden`, reuses `getNavLinks`, marks the active route with `aria-current="page"` via `isNavLinkActive` (exact/child path matching for `/ita` and `/news`; only the exact home route for the home link), and uses `pb-safe` for the home indicator. Any fixed footer UI must reserve space: the `Footer` keeps `pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0` so the bar never covers the copyright row — keep this in sync if the bar's height changes. The **floating action group** (`src/components/FloatingActions.tsx`, mounted in the layout) is `z-40` and uses `bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:bottom-6` so it clears the bottom nav on mobile; its scroll-to-top button appears via a scroll listener (call `setState` only inside the listener callback, never in the effect body — `react-hooks/set-state-in-effect`) and its `window.scrollTo` respects `prefers-reduced-motion`. If you add or move fixed bottom-right UI, keep the clearance values consistent with `BottomNav`/`Footer`. The global `prefers-reduced-motion` block in `globals.css` disables transitions and smooth scrolling for reduced-motion users — account for it when adding new animations (don't rely on `scroll-behavior` or long `transition-duration`s).
* **ITA portal dashboard (`ItaDashboard`, `'use client'`, composed on `/ita-portal`):** a status filter (`aria-pressed` chips) + live indicator search filter the 41-indicator grid (no URL sync — this is an in-page convenience; the `/ita` hub keeps URL-driven `?category=`). Group tabs are deep-linkable via `#group-<key>` URL hashes — tracked with `useSyncExternalStore` on `hashchange` (server snapshot empty), tabs remount on the hash, and manual tab clicks keep the hash shareable via `history.replaceState`. Progress bars use the disclosure score via `scoreBarClass()` (green ≥80, gold ≥60, amber below). Summary cards render counts with a share-of-total mini progress bar (`role="progressbar"`).
* **Homepage hero (Gov Web 3.0 §2.2):** `PromoBanner` renders a full-bleed navy hero — each slide is a 16:9 SVG scene (`public/images/hero-*.svg`, regenerated with `node scripts/generate-hero-images.mjs`) cross-faded under a readable navy gradient, with the slide copy and a frosted-glass "Main Highlights" panel; the gold **`HomeStats`** band sits right below, and **`AnnouncementPopup`** (once per session, dismissible, WAI-ARIA dialog with focus trap) reuses `dict.promo.slides[0]` so the hero copy stays a single source of truth.
* **Dark mode:** the `.dark` class on `<html>` activates the navy palette (`@custom-variant dark`). The root layout renders the **pre-paint init script** (`src/lib/theme.ts` `themeInitScript`) in `<head>` via the **`InlineScript`** client component (`src/components/InlineScript.tsx`) and sets `suppressHydrationWarning` on `<html>` — keep both when touching the layout. ❌ Never render a raw `<script dangerouslySetInnerHTML>` in a component: React warns "Encountered a script tag while rendering React component" in dev. `InlineScript` renders `type="text/javascript"` on the server (executes during HTML parse) and `type="text/plain"` on the client (inert, no warning). `ThemeToggle` persists to `localStorage` under `THEME_STORAGE_KEY` and reads the class via `useSyncExternalStore` (icons are CSS-switched with `dark:hidden`/`hidden dark:block` — no state-dependent icon rendering). Do not switch to `useState`-in-`useEffect` syncing (fails the `react-hooks/set-state-in-effect` lint rule).
* **Accessibility controls (Gov Web 3.0):** `AccessibilityControls` (header utility bar `lg+`, footer utility bar, mobile sheet) offers text size A−/A/A+ (`data-font-scale` on `<html>`; the rem-based rules in `globals.css` rescale all text) and a high-contrast toggle (`.high-contrast` overrides deepen muted text and brighten low-opacity white text on navy). On the navy footer pass `variant="navy"` so the idle buttons stay readable on dark. Preferences persist under `A11Y_STORAGE_KEY` and apply pre-paint. Touch targets follow the ~44px guideline — the search box and icon buttons are `h-10`/`size-10`, small buttons use `min-h-9`; keep new interactive controls in that range.
* **Cookie consent (PDPA):** the banner (`CookieConsent`, mounted in the root layout) floats above the bottom nav on mobile (`bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:bottom-6 lg:max-w-2xl`) — keep the clearance consistent with `BottomNav`/`FloatingActions`. The homepage **promo carousel** (`PromoBanner`) auto-rotates with explicit Play/Pause controls and disables auto-play for `prefers-reduced-motion` users (WCAG 2.1 SC 2.3.3), pausing on hover/focus.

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
  fileUrl?: string;       // optional downloadable attachment (e.g. job posting PDF)
  fileSize?: string;
  jobMeta?: {             // present ⇒ this item is a job announcement
    department: LocalizedText;
    type: LocalizedText;  // employment type, e.g. "พนักงานจ้างตามภารกิจ"
    deadline: string;     // ISO YYYY-MM-DD
  };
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

```typescript
export type EServiceCategory = "citizen" | "business" | "tracking";
export type EServiceStatus = "online" | "inperson" | "hybrid";

export interface EServiceStep {
  title: LocalizedText;
  desc: LocalizedText;
}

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
  steps: EServiceStep[];
  documents: LocalizedText[];
  thaId: boolean;             // supports ThaID national digital-ID sign-in
}
```

Also defined: `ItaIndicator` (code, title, group, status, score 0–100), `OrgStats`, `EService` models (above).

* **Rich-media news (events):** `NewsItem.media` (`coverImage`, `images[]`, `videoUrl`, `youtubeId`) renders cover thumbnails on `/news` cards and the homepage feed, and a hero image + YouTube embed (`youtube-nocookie`, lazy) / self-hosted `<video>` + lightbox gallery (`src/components/news/`) on `/news/[id]`. Event photo albums are derived by `getGalleryAlbums()` into the **`/gallery`** page (`/th/gallery`, `/en/gallery`), linked from the `/news` page header, the footer quick links, the HTML sitemap and `src/app/sitemap.ts`. Placeholder event illustrations are generated by `scripts/generate-event-placeholders.mjs` into `public/images/`. **Cover containers use `aspect-[3/2]`** (matching the 800×533 placeholder SVGs, so `object-cover` never crops them) on every cover surface — `/news` cards, `HomeNews` feed, `/gallery` album cards, the detail-page hero and gallery thumbnails; only video players (`NewsMedia`) stay `aspect-video`. **Real uploads are normalized to 3:2 at ingestion** via `sharp` (already a Next.js dependency): drop originals in `public/uploads/` and run `node scripts/process-covers.mjs` (or `--single <file>`) to write WebP covers (1200×800 + 640×427, EXIF-aware center-crop) into `public/images/covers/`; the **`POST /api/covers`** route (`src/app/api/covers/route.ts`) is the same pipeline for the future CMS upload flow — the upload handler requires an admin session (Better Auth role `admin`, same policy as `sendNotification`); the GET `/api/covers/[name]` route that serves stored files stays public.
* **Cross-links & archive:** `/ita/[code]` shows related news and `/news/[id]` shows related documents via `getRelatedNewsForDocument()` / `getRelatedDocumentsForNews()` in `data-service.ts` (document-category ↔ news-category map, matched on canonical `th` labels). The `/ita` page renders the annual-report archive from `getArchiveReports()` (rendered with the shared `RelatedDocRow` for doc links). When extending, keep the mapping table in `data-service.ts` in sync with any new categories.

* **`NewsItem.body`** holds the full bilingual article text — paragraphs separated by blank lines. The `/news/[id]` page splits on blank lines (`\n\n`) to render paragraphs and feeds the `NewsArticle` JSON-LD; `excerpt` is used by list cards and the homepage. Fetch news only via `getNews()`, `getNewsById()`, `getRelatedNews()` in `src/lib/data-service.ts`; related news shares a category (matched on the `th` label).

## 7. AI Code Generation Do's & Don'ts

* ✅ **DO** keep components as **Server Components** by default; use `'use client'` only for interactive state or browser APIs (`useState`, `usePathname`, event listeners).
* ✅ **DO** keep the pre-paint init-script pattern (`InlineScript` in `<head>`) for theme/a11y/consent — never render raw `<script>` tags.
* ✅ **DO** reuse the shared shells for new sections: `EServiceCard`/`EServicesPreview` for services, `PolicyPage` for legal pages, `FilterChips` for filters.
* ✅ **DO** reuse `isNavLinkActive` for any nav active-state logic (header, sheet, bottom nav) and `scoreBarClass`-style helpers for status colours — don't hand-roll pathname matching or duplicate colour maps.
* ✅ **DO** keep new interactive controls touch-friendly (`size-10`/`h-10`/`min-h-9`).
* ❌ **Do NOT** rename `A11Y_STORAGE_KEY`, `CONSENT_STORAGE_KEY` or the consent banner `id` (`openita-consent-banner`) without updating the matching pre-paint script.
* ✅ **DO** use Lucide icons and render ITA tags clearly (e.g. `<Badge>ITA O41</Badge>`).
* ✅ **DO** use Tailwind v4 utilities with shadcn primitives; add focus-visible styles to custom links.
* ✅ **DO** localize every user-facing string in both dictionaries (no hardcoded Thai/English in components).
* ✅ **DO** build page metadata through `buildMetadata()` in `src/lib/seo.ts` and add new static routes to `src/app/sitemap.ts`.
* ❌ **Do NOT** create `src/app/layout.tsx` outside `[lang]`.
* ❌ **Do NOT** import `mock-data.ts` in UI code or bypass `SITE_CONFIG.isDemoMode`.
* ❌ **Do NOT** reintroduce `src/middleware.ts`; use `src/proxy.ts`.
* ❌ **Do NOT** write inline `style={{ ... }}` attributes; use Tailwind classes (except dynamic values like progress-bar widths, which are fine).
* ❌ **Do NOT** hardcode URLs — use `SITE_CONFIG.siteUrl` (placeholder) for absolute links, metadata and structured data.
