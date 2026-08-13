# THEME ENGINE — Planning Document

> **Status:** **Phase 0 ✅, Phase 1 ✅, Phase 2 ✅, Phase 3 ✅ implemented (2026-08-13).** Phase 4 in progress (corporate sections shipped; DB/storage paths pending).
> **Sources:** merges `Note2.md` (requirements: brand tokens, typography, hero presets, section builder, UI shape presets for gov + corporate) and `Note3.md` (architecture: DB theme schema, CSS-variable token injection, dynamic section mapping, live preview) into a concrete plan for **this** codebase (OpenITA, Next.js 16.3 App Router + Tailwind v4 + Shadcn v5).
> **Owner:** (assign) · **Last updated:** 2026-08-13

---

## 1. Purpose & scope

Build a **Theme Engine** so a non-developer admin can restyle the portal — colors, fonts, corner radius, hero style, and homepage section layout — **without editing code**. It must serve both:

- **Government mode** (`orgType: "government"`) — agency-brand colors, gov-standard Thai fonts (TH Sarabun/Sarabun), accessibility-first palettes (WCAG 2.1), Gov Web 3.0 structure (ITA widgets, e-GP, e-services).
- **Corporate mode** (`orgType: "corporate"`) — free CI color choice, modern sans fonts, dark mode, corporate sections (features, testimonials, pricing, contact form + map).

The engine is **config-driven**: a `ThemeConfig` JSON document (stored in DB in production, mock data in demo mode) fully describes the look and the homepage layout. Server Components render it at request/build time; a client **editor** (later phase) provides live preview.

Scope boundaries for this plan:

- **In scope:** token engine (colors/radius/fonts), hero presets, homepage section registry (order + visibility), theme data model + data layer, live-preview editor.
- **Out of scope for now (design for later):** content management inside section blocks (block *data* editing), custom font upload, per-user theme override.
- **Not supported (Community Edition):** no multi-tenancy — this edition is single-org by design, with **no org key** in the data model (see §11).

---

## 2. Requirement → codebase mapping (from Note2)

| Note2 requirement | What it means here | Where it lands in this codebase |
|---|---|---|
| Color Palette Switcher | Admin picks brand colors; everything re-tints | Override existing tokens (`--primary`, `--secondary`, `--accent`, `--gold`, `--navy`, …) in `src/app/globals.css` via injected CSS variables (§5) |
| Accessibility Color Schemes | High-contrast variants per WCAG 2.1 | Reuse the existing `.high-contrast` system (`src/lib/accessibility.ts`); ship 2 built-in accessible palettes (§5.4); editor validates contrast |
| Dark Mode (auto) | Light + dark token sets, auto by system pref | Existing `.dark` class + `themeInitScript` (`src/lib/theme.ts`) — unchanged; theme config supplies a dark palette (§5.3) |
| Typography Controls | Gov vs corporate font families | Static `next/font/google` registry (Sarabun / Kanit / Prompt / Noto Sans Thai) switched via `--font-sans`/`--font-heading` (§6) |
| Hero presets (A/B/C) | Selectable first-fold templates | Preset A ≈ current `PromoBanner`; B = new search-centric hero (reuses `SearchBox`); C = new executive-split hero (§7) |
| Drag & Drop Section Builder | Widget-based homepage, toggle + reorder | Section registry keyed by `type`, driven by `layout.sections[]` (§8) |
| Gov modules (ITA / e-Service / Executive / Procurement) | Reorderable homepage blocks | Existing components: `ItaCta`, `EServicesPreview`, `HomeNews`/`HomeAnnouncements`, `OpenDataHub`, `HomeStats` (§8.2) |
| Corporate modules (Features / Testimonials / Pricing / Contact+Map) | New blocks for `orgType: "corporate"` | New components in `src/components/sections/` (§8.3) |
| Border radius & shadows (Sharp & Formal vs Rounded & Modern) | Global "mood" switch | Single `--radius` knob + a `--shadow-*` pair — the radius scale already derives from `--radius` (§4, §5.5) |

---

## 3. Current-state audit (what already helps us)

Good news — the design system was built token-first, so the engine is mostly *data plumbing*, not a rewrite:

1. **All colors are already CSS variables** in `src/app/globals.css` (`:root` / `.dark` blocks) and aliased through Tailwind v4 `@theme inline` (`--color-primary: var(--primary)`, `--color-gold`, `--color-navy`, …). Every `bg-primary`, `text-gold`, `bg-navy` utility already reads the variables — **no component changes needed for colors**.
2. **The radius scale already derives from one variable.** `@theme inline` defines `--radius-sm … --radius-4xl` as `calc(var(--radius) * …)`, and components use `rounded-xl/2xl/3xl` etc. — all `var(--radius-*)` derivatives. Audit result: the only arbitrary radius values in `src/` are `rounded-[min(var(--radius-md),10px)]` in `src/components/ui/button.tsx`, which are **still token-driven**. A radius preset is literally one value of `--radius`. Deliberate exceptions: `rounded-full` / `rounded-4xl` pills (chips, badges, buttons) stay pill-shaped — by design.
3. **No hardcoded hex/arbitrary colors** were found in components (`bg-[#…]` etc.). The only inline `style` attributes are dynamic progress-bar widths — the sanctioned exception to the "no inline style" rule.
4. **Pre-paint script pattern exists** (`InlineScript` + `themeInitScript`/`a11yInitScript`/`consentInitScript` in `src/app/[lang]/layout.tsx`). The theme token injection can follow the same no-flash philosophy (§5.2).
5. **Data access is centralized** in `src/lib/data-service.ts` behind `SITE_CONFIG.isDemoMode`. Theme data must follow this rule (§9.1).
6. **Homepage is a composition of sections** in `src/app/[lang]/page.tsx` (`PromoBanner` → `AnnouncementPopup` → `HomeStats` → `EServicesPreview` → `HomeNews` → `OpenDataHub` → `ItaCta`) — a natural candidate to become the `layout.sections` registry (§8).
7. **Locale handling** is centralized (`next/root-params`, dictionaries, `navUrl()`) — theme config is **locale-agnostic** (colors, fonts, section order); any localized copy (labels, ticker text, hero strings) goes in the dictionaries, not in theme JSON.

Gaps to close:

- `--font-sans` / `--font-heading` are hardwired to the three `next/font` families in the layout (§6).
- `HomeNews` (tabbed client feed) and `HomeAnnouncements` (two-panel server band) both exist; page.tsx currently uses `HomeNews`. The registry should expose **both** as selectable section types.
- `PromoBanner` mixes the hero *and* the "Main Highlights" panel; hero presets need that split (§7).
- No theme/styling config type, no `getOrgTheme()` in the data layer.

---

## 4. Design principles (adapted from Note3 to this stack)

1. **One JSON → whole site.** `ThemeConfig` is the single source of truth for look + homepage layout. No hardcoded theme values in components.
2. **Tokens as CSS variables, not Tailwind classes.** This is Tailwind **v4** — there is **no `tailwind.config.js`** (Note3's example does not apply). The `@theme inline` mapping in `globals.css` already translates variables to utilities; the engine only ever writes *variables*.
3. **Server-rendered, pre-paint.** The public site renders tokens server-side (no client `useState`-in-`useEffect` — that fails this repo's `react-hooks/set-state-in-effect` lint). The editor preview is the only client-side token writer (§9.4).
4. **Server Components by default.** Section components stay server components (they already fetch via `data-service`); only interactive chrome (`PromoBanner` controls, `HomeNews` tabs, `SearchBox`) is client.
5. **Governed by existing rules.** Data only via `data-service.ts` (never import `mock-data` in UI); no raw `<script>` tags (use `InlineScript`); all user-facing strings in **both** `th.json` and `en.json`; URLs via `src/lib/nav-url.ts`.
6. **Feature flag friendly.** Theme engine activates per org, so the current hardcoded homepage remains the fallback until the registry replaces it.

---

## 5. Theme data model

### 5.1 TypeScript types (`src/types/open-ita.ts`)

```ts
export type OrgType = "government" | "corporate";
export type HeroStyle = "gov-slider" | "search-centric" | "executive-split";
export type ShapePreset = "sharp" | "rounded";

export type SectionType =
  // existing gov blocks
  | "stats" | "e-service-grid" | "news-feed" | "announcements"
  | "open-data" | "gov-ita"
  // new corporate blocks
  | "features" | "testimonials" | "pricing" | "contact-map";

export interface ThemeSection {
  id: string;          // e.g. "sec-1"
  type: SectionType;
  visible: boolean;
  order: number;
}

export interface ThemePalette {
  primary: string;     // --primary
  primaryForeground: string;
  secondary: string;
  accent: string;
  background: string;  // --background
  foreground: string;  // --foreground
  gold: string;        // --gold (gov accent; corporate may reuse as CTA highlight)
  navy: string;        // --navy (footer/hero surfaces)
}

export interface ThemeConfig {
  orgType: OrgType;   // no org key — single-org by design (Community Edition)
  version: number;          // bump on breaking token changes
  tokens: {
    palette: { light: ThemePalette; dark: ThemePalette };
    fontFamily: "noto-sans" | "sarabun" | "kanit" | "prompt"; // §6
    fontHeading: "noto-serif" | "sarabun" | "kanit" | "prompt";
    shape: ShapePreset;     // drives --radius + shadow scale (§5.5)
  };
  layout: {
    heroStyle: HeroStyle;
    sections: ThemeSection[];
  };
}
```

### 5.2 Example JSON (stored per org)

```json
{
  "orgType": "government",
  "version": 1,
  "tokens": {
    "palette": {
      "light": { "primary": "#1e3a8a", "primaryForeground": "#ffffff", "secondary": "#0284c7", "accent": "#f59e0b", "background": "#fbfaf7", "foreground": "#1f2937", "gold": "#eab308", "navy": "#101d3d" },
      "dark":  { "primary": "#7db4ff", "primaryForeground": "#101d3d", "secondary": "#254e77", "accent": "#fbbf24", "background": "#101826", "foreground": "#f4f4f5", "gold": "#facc15", "navy": "#0a1220" }
    },
    "fontFamily": "noto-sans",
    "fontHeading": "sarabun",
    "shape": "rounded"
  },
  "layout": {
    "heroStyle": "gov-slider",
    "sections": [
      { "id": "sec-1", "type": "stats", "visible": true, "order": 1 },
      { "id": "sec-2", "type": "e-service-grid", "visible": true, "order": 2 },
      { "id": "sec-3", "type": "announcements", "visible": true, "order": 3 },
      { "id": "sec-4", "type": "open-data", "visible": true, "order": 4 },
      { "id": "sec-5", "type": "gov-ita", "visible": true, "order": 5 }
    ]
  }
}
```

---

## 6. Token injection (CSS variables — Note3 §2, adapted)

### 6.1 New module: `src/lib/theme-engine.ts`

Pure functions (no React), shared by the server layout and the client editor:

- `tokensToCss(theme: ThemeConfig): string` — returns a CSS string:
  ```css
  html:root {
    --primary: #1e3a8a;
    --primary-foreground: #ffffff;
    --secondary: #0284c7;
    --accent: #f59e0b;
    --background: #fbfaf7;
    --foreground: #1f2937;
    --gold: #eab308;
    --navy: #101d3d;
    --radius: 1rem;            /* shape preset */
    --font-sans: var(--font-sarabun);
    --font-heading: var(--font-sarabun);
  }
  html:root.dark { /* dark palette, same keys */ }
  ```
- `shapeToRadius(shape: ShapePreset): string` — `sharp` → `0.25rem` (Sharp & Formal: 0–4px), `rounded` → `0.75rem` (12px, within the 8–16px range and equal to the pre-engine default, so the stock theme stays pixel-identical).
- `validateTheme(theme: ThemeConfig): string[]` — returns list of WCAG 2.1 AA contrast failures for token pairs (primary↔primary-foreground, background↔foreground, gold↔gold-foreground, navy↔white). Used by the editor and by a CI check.

**Cascade note:** use `html:root` (specificity 0,1,1) so the injected rules win over `:root` (0,1,0) in `globals.css` regardless of stylesheet order. Verify visually in dev + screenshot pass.

### 6.2 Server rendering (no FOUC)

In `src/app/[lang]/layout.tsx` (server component), after fetching the theme via `getOrgTheme()`:

```tsx
<head>
  {/* existing pre-paint scripts: theme-init, a11y-init, consent-init */}
  <style id="theme-tokens" data-theme-version={theme.version}>
    {tokensToCss(theme)}
  </style>
</head>
```

- Rendered at HTML-parse time → **no flash of default theme**.
- This is the sanctioned dynamic-value exception to the "no inline styles" rule — the *mechanism* is a stylesheet, not element styles.
- If `getOrgTheme()` returns null/fallback, render nothing → current `globals.css` defaults apply.

### 6.3 Dark mode (unchanged plumbing)

`ThemeToggle` toggles `.dark` on `<html>`; `themeInitScript` applies saved/system preference pre-paint. The engine only supplies the `.dark` palette values. High-contrast overrides in `globals.css` (`.high-contrast` block) must **not** be overridden by theme tokens — the user toggle stays authoritative.

### 6.4 Accessible palettes (Note2 requirement)

- Ship 2 built-in **high-contrast presets** (black/yellow, white/black) in the editor as selectable palettes — they are just `ThemePalette` values that pass `validateTheme`.
- Editor shows live AA contrast pass/fail per token pair; block publish if failures remain (with a "publish anyway" override for admins).

### 6.5 Shape presets — shadows

Add a second knob alongside `--radius`: define `--shadow-soft` / `--shadow-hard` custom properties in `globals.css`, defaulting to current values, and replace the handful of `shadow-sm`/`shadow-xl` card treatments? **No — keep it minimal for Phase 1:** shadow scale is already uniform (`shadow-sm` cards, `hover:shadow-xl`). Defer a shadow knob; the radius preset alone delivers the visual mood change. Note it in the editor as "coming soon".

---

## 7. Typography (Note2 §1, adapted to `next/font`)

**Constraint:** `next/font/google` is build-time — font families must be statically imported in the layout; a DB font *name* cannot be loaded at runtime.

### 7.1 Font registry: `src/lib/fonts.ts`

```ts
export const FONT_OPTIONS = [
  { id: "noto-sans",  variable: "--font-noto-sans-thai",  family: "Noto Sans Thai",  gov: true },
  { id: "sarabun",    variable: "--font-sarabun",         family: "Sarabun",         gov: true },
  { id: "kanit",      variable: "--font-kanit",           family: "Kanit",           gov: false },
  { id: "prompt",     variable: "--font-prompt",          family: "Prompt",          gov: false },
] as const;
```

- Layout statically defines each family with `next/font/google` (latin + thai subsets) and adds **all** variables to `<html className>` (e.g. `notoSansThai.variable`, `sarabun.variable`, …). Bundling cost is the trade-off for runtime switching; revisit with self-hosted subsetting if the bundle grows.
- The theme sets `--font-sans` / `--font-heading` in `tokensToCss` to the selected variable (e.g. `var(--font-sarabun)`). All typography already flows from `--font-sans` / `--font-heading` (via `@theme inline`).
- Gov default: `noto-sans` body + `noto-serif` heading (current look). Sarabun is the classic TH gov standard; Kanit/Prompt for corporate.
- **Custom font upload** (WOFF2 self-hosted, admin-managed) is a later phase — the `tokensToCss` function is already agnostic to where the `--font-*` variable comes from.

---

## 8. Hero presets (Note2 §2)

`layout.heroStyle` selects one; rendering stays in the homepage page (server). New module `src/lib/hero-registry.ts` (component map, mirrors §9):

| Preset | Key | Implementation | Notes |
|---|---|---|---|
| A — Gov Core (full-bleed banner + ticker + quick buttons) | `gov-slider` | Current `PromoBanner` (16:9 carousel + Main Highlights) | Keep as-is; ticker is a future enhancement (dictionary-driven `TickerNews` band under the hero) |
| B — Citizen Portal / Corporate Search (big search bar + trending keywords) | `search-centric` | New `src/components/heroes/SearchCentricHero.tsx` | Reuses `SearchBox` (must stay inside a `<Suspense>` boundary per repo rule) + trending hashtag links (dictionary block `hero.trending` in **both** locales) |
| C — Executive Split (slogan + video/3D) | `executive-split` | New `src/components/heroes/ExecutiveSplitHero.tsx` | Left: slogan + org intro (dictionary). Right: YouTube embed reusing the `NewsMedia` `youtube-nocookie` lazy-iframe pattern, or a `public/images/hero-*.svg` artwork |

- All presets keep the frosted-glass/navy treatment conventions (reuse `bg-navy` + `text-white` utilities) so tokens re-tint them automatically.
- `AnnouncementPopup` (once-per-session modal) reuses `dict.promo.slides[0]` — it stays mounted regardless of hero preset (it is a global behavior, not a section).

---

## 9. Section builder & registry (Note2 §3 + Note3 §3)

### 9.1 Registry module: `src/lib/section-registry.tsx`

A `Record<SectionType, ComponentType<{ dict: Dictionary; lang: Locale; theme: ThemeConfig }>>`-style map plus the render helper:

```tsx
export function renderSections(theme: ThemeConfig, props: SectionRenderProps) {
  return theme.layout.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order)
    .map((s) => {
      const Component = SECTION_REGISTRY[s.type];
      return Component ? <Component key={s.id} {...props} /> : null;
    });
}
```

Unknown types are skipped (forward-compatible). New section types require a registry entry + a dictionary block (both locales) before they can be configured.

### 9.2 Existing gov blocks → section types

| `type` | Component | Props today (page.tsx) |
|---|---|---|
| `stats` | `HomeStats` | `dict`, `lang` |
| `e-service-grid` | `EServicesPreview` | `dict`, `lang`, `services` |
| `news-feed` | `HomeNews` (tabbed, client) | `dict`, `lang`, `news`, `notices`, `jobs`, `jobsViewAllHref` |
| `announcements` | `HomeAnnouncements` (two-panel server band) | `dict`, `lang`, `notices`, `jobs`, `jobsViewAllHref` |
| `open-data` | `OpenDataHub` | `dict`, `lang` |
| `gov-ita` | `ItaCta` | `dict`, `lang` |

The homepage (`src/app/[lang]/page.tsx`) becomes: fetch theme → render hero by preset → `renderSections(...)` with the shared props. The current hardcoded order remains as the **default `sections[]` in `mockTheme`** so nothing visually changes until an admin edits it.

### 9.3 New corporate blocks (Note2 §3)

New server components in `src/components/sections/`:

| `type` | Component | Content source (Phase 1 = mock; Phase 2 = section `data` in theme JSON) |
|---|---|---|
| `features` | `FeaturesSection` | Carousel/grid of 4–6 features — mock list in `mock-data.ts` (typed `CorporateContent`), dictionary labels |
| `testimonials` | `TestimonialsSection` | Quote cards + client logo strip — mock list |
| `pricing` | `PricingSection` | 3-tier comparison table — mock list |
| `contact-map` | `ContactMapSection` | Reuses `SITE_CONFIG.contact` + `mapEmbedUrl` (OpenStreetMap embed, no API key) + mailto link |

All follow existing section shell conventions: `<section className="scroll-mt-28 bg-background">`, `max-w-6xl`, `py-16 sm:py-20 lg:py-24`, eyebrow `text-gold-foreground dark:text-gold`, heading `font-heading`. Render nothing (not an empty shell) when their content list is empty.

### 9.4 Live preview editor (Note3 advantage #2)

Admin route `src/app/[lang]/admin/theme/page.tsx` (client editor, **gated behind admin auth** — same rule as `sendNotification`/`/api/covers`; sign in at `/[lang]/login` with the seeded admin account, or the demo account auto-created in demo mode):

- Editor state = draft `ThemeConfig` held in the client (`useState` from user input only — no effects syncing state, per lint rules).
- Preview: a client `ThemePreview` component renders `<style>{tokensToCss(draft)}</style>` inside a preview iframe/panel — token writes are dynamic values, so no rule conflict. Theme config *changes* apply instantly; `dict`/data stays the live site's.
- Persist via a new server action `saveTheme(theme: ThemeConfig)` in `src/app/actions.ts` (pattern exists for Web Push actions). Publish = write + bump `version`.
- The **public site is statically generated** (`generateStaticParams` for th/en). Until real DB + revalidation exist, publishing requires a rebuild or an on-demand revalidation trigger — call this out in the editor UI ("Publish rebuilds the site"). See §10/§12 for the production path.

---

## 10. Data layer & storage (Note3 §1, applied)

1. **Type:** add `ThemeConfig` (+ `OrgType`, `HeroStyle`, `ShapePreset`, `SectionType`, `ThemePalette`, `ThemeSection`) to `src/types/open-ita.ts`.
2. **Mock:** `mockTheme: ThemeConfig` in `src/data/mock-data.ts` — gov type, current visual defaults, current section order (§9.2 default). Keep `mockTheme` in sync with `SITE_CONFIG` org identity.
3. **Service:** `getOrgTheme(): Promise<ThemeConfig | undefined>` in `src/lib/data-service.ts` — DB-first when `DATABASE_URL` is set (reads the `theme` JSONB of the webconfig row), demo/override-file fallback otherwise; `undefined` → globals.css defaults.
   ```ts
   export async function getOrgTheme(): Promise<ThemeConfig | undefined> {
     if (process.env.DATABASE_URL) {
       const config = await queryWebConfigRow();
       if (config?.theme) return config.theme;
     }
     if (IS_DEMO_MODE) return readThemeOverride() ?? mockTheme;
     return undefined;
   }
   ```
   UI never imports `mock-data.ts`.
4. **Storage (production):** the single `web_config` row (`src/db/schema/settings.ts`, fixed `id` — see §11) holds the `theme` JSONB column plus `theme_version`/`published_at`, and an admin-editable `site_config` JSONB column (`SiteConfig` — org identity/contact/social; `getSiteConfig()` deep-merges DB overrides over `DEFAULT_SITE_CONFIG`). The editor's `saveTheme`/`publishTheme` is the theme write path, `publishSiteConfig` the site-config one.

---

## 11. Single-org by design (Community Edition)

**Decision (2026-08-13): no multi-tenancy.** The Community Edition is **single-org by design** — there is **no org key anywhere**, not even for a future fork.

- `SITE_CONFIG` is the single org identity (`egpId`, contact/social, map) — there is no `organizationId` field.
- The `web_config` table is **one fixed row**: primary key `id = 'default'` (`WEB_CONFIG_ID` in `src/lib/config.ts`), so `getOrgTheme()`/`getWebConfig()`/`publishTheme()` always target that single row.
- True per-org domains (`yourplatform.com/org-slug`) would collide with this repo's core invariants: `[lang]` routes, `src/proxy.ts` locale redirect, static generation per locale, and `SITE_CONFIG`-driven metadata/JSON-LD. A multi-org edition is a **separate workstream** that belongs in a fork, not in CE — and it would add the org key back then.

---

## 12. Phased roadmap

### Phase 0 — Audit & hardening (0.5–1 day) ✅
- [x] Grep audit for hardcoded radii/colors outside tokens (clean per §3 — the only arbitrary radii are token-driven `rounded-[min(var(--radius-md),…)]` in `ui/button.tsx`).
- [x] Add `ThemeConfig`/`ThemePreset` types + `mockTheme` + `getOrgTheme()`/`getThemePresets()` (data layer, no UI wiring).
- [x] `npm run lint` + `npm run build` green.

### Phase 1 — Token engine (2–3 days) — delivers Note2 §1, §4 ✅
- [x] `src/lib/theme-engine.ts` (`tokensToCss`, `shapeToRadius`, `validateTheme` — WCAG 2.1 AA, hex + `oklch()`).
- [x] `<style id="theme-tokens">` injection in `[lang]/layout.tsx` (server, pre-paint; `html:root` beats globals.css `:root`).
- [x] Font registry (`src/lib/font-options.ts` metadata + `src/lib/fonts.ts` `next/font` instances; only active families' variable classes land on `<html>`).
- [x] Ship 2 gov + 2 corporate + 2 high-contrast preset palettes in `mock-data.ts` (all pass `validateTheme`).
- [x] Screenshot pass (`npm run build && npm run start && npm run screenshots`) — 16/16 captured, clean server log.

**Implementation notes (Phase 0–1, 2026-08-13):**

- **Font switching needed a `globals.css` change.** `--font-sans`/`--font-heading`/`--font-mono` moved from the `@theme inline` block to a plain `@theme` block: with `inline`, `font-sans` utilities bake `var(--font-noto-sans-thai)` in at build time, so the runtime `--font-sans` override had no effect. Verified in the built CSS: `html { font-family: var(--font-sans) }` + `:root { --font-sans: var(--font-noto-sans-thai) }`.
- **Font files are lazy.** All five families' `@font-face` rules appear in the CSS bundle (a few hundred bytes each), but only the *active* fonts' variable classes are on `<html>`, so inactive family files are never downloaded.
- **`validateTheme` math was validated under Node** against known pairs (white/black = 21:1, yellow/black = 14.88:1, royal-blue/white = 16:1). The default palette passes AA; preset colors were tuned where white text on mid-tone brand colors failed (e.g. emerald `#059669`→`#047857`).
- **`mockTheme` tokens mirror `globals.css` exactly** (oklch values), so the injected default theme is pixel-identical to the pre-engine site — confirmed by the screenshot pass.
- **`ThemePalette` carries 12 tokens** (the 8 planned + `secondaryForeground`/`accentForeground`/`mutedForeground`/`goldForeground`) so CTA/accent and eyebrow treatments stay coherent across presets.

### Phase 2 — Hero presets + section registry (3–4 days) — delivers Note2 §2, §3 ✅
- [x] `src/lib/hero-registry.tsx` (`renderHero`) + `src/components/heroes/SearchCentricHero.tsx` + `ExecutiveSplitHero.tsx`; `heroPresets` dict block in th + en; homepage renders `renderHero(heroStyle)`, unknown style falls back to `PromoBanner`.
- [x] `src/lib/section-registry.tsx`; homepage page.tsx refactored to registry-driven rendering (`renderSections`, `FALLBACK_HOME_SECTIONS`).
- [x] Default `mockTheme.sections` = current order; `announcements` + `news-feed` both registered/selectable.
- [x] Verify `/th`, `/en`, 404, sitemap unchanged — pre/post refactor home HTML diffed byte-identical (modulo build-asset hashes); toggling `news-feed` visible:false in `mockTheme` removed `#news` from the rendered page, proving the registry drives the homepage.

**Phase 2 notes (2026-08-13):**

- `SearchCentricHero` reuses the header `SearchBox` inside its own `<Suspense>` boundary (space-reserving fallback) — the search *form* is client-rendered, matching the header pattern; only the fallback pill appears in the static HTML.
- Trending keyword chips are dictionary-driven (`heroPresets.search.trending[]` with `label`/`target`/`query`) and link into the existing `?q=` search routes; the `target` string is narrowed to `ita|news|egp` at the component (dictionary types are plain `string`).
- `ExecutiveSplitHero`'s media card uses the hero-2 artwork + a play overlay linking to `SITE_CONFIG.social.youtube.url` — no fake embed; swap for a `youtube-nocookie` iframe (per `NewsMedia`) once a real org intro video exists.
- Verified by temporarily setting `mockTheme.layout.heroStyle` to each preset and rebuilding: carousel markers vanish / search pill + trending chips appear / executive copy + channel link appear — then reverted to `gov-slider` and rebuilt.

### Phase 3 — Editor + live preview (4–6 days) — delivers Note3 advantage #2 ✅
- [x] `/[lang]/admin/theme` editor (client `ThemeEditor`) with preset picker, palette color pickers (light/dark), shape/hero chips, font selects and section order/visibility controls.
- [x] Live preview — the editor re-tints the whole page via a draft `<style id="theme-preview-tokens">` (`html:root`, later in the DOM than the layout's tokens) + AA contrast panel (`validateTheme`).
- [x] `saveTheme` server action (now admin-gated via `getAdminSession`, same policy as `sendNotification`/`saveSiteConfig`) — validates AA unless `force`, bumps `version`, writes `theme-override.json`; publish-rebuild note in the UI.
- [x] E2E sanity: wrote the gov-forest preset to `theme-override.json`, rebuilt — homepage HTML carried `--primary:#1b5e20`, Sarabun font var and `font-sarabun` class; removed the file and rebuilt to restore the default. Both `/th/admin/theme` + `/en/admin/theme` serve 200.

**Phase 3 notes (2026-08-13):**

- **Publish model:** demo save writes `theme-override.json` (gitignored) at the repo root; `getOrgTheme()` prefers it over `mockTheme`. The public site is SSG, so the saved theme applies on the next `npm run build` — surfaced in the editor as "rebuild the site to publish". Real DB + on-demand revalidation is the Phase 4 production path.
- **Live font preview:** the layout now applies *all* selectable font variable classes on `<html>`. `next/font` emits every family's `@font-face` rule into the CSS bundle regardless, and files download only when a rendered element uses the family — so this costs no extra downloads and makes any font previewable.
- **`scripts/generate-types.mjs` fix:** object keys that aren't valid identifiers (e.g. `e-service-grid` from `sectionLabels`) are now JSON-quoted — previously the generated `Dictionary` failed to parse.
- **Admin route** is intentionally not in the public nav, the HTML sitemap or `sitemap.xml` (admin tooling). Auth landed with the Better Auth integration: `/login` + an admin-layout guard (`getAdminSession`) gate the editors, `saveTheme`/`saveSiteConfig`/`sendNotification` and `POST /api/covers`.

### Phase 4 — Corporate mode + production storage (opt-in, 5+ days)
- [x] New corporate sections (`features`/`testimonials`/`pricing`/`contact-map`) + content types (`CorporateContent` etc.) + `mockCorporateContent` + `getCorporateContent()`; registered in the section registry.
- [x] DB schema + read path for `getOrgTheme` — `web_config` table (`src/db/schema/settings.ts`, migration `drizzle/0000_*.sql`), `getWebConfig()` in data-service (lazy DB import, guarded by `DATABASE_URL`), single-org seed (`npm run db:seed`).
- [x] DB write path for `saveTheme` — `publishTheme` in data-service.ts upserts the `web_config` row (theme JSONB + `themeVersion` + `publishedAt`); `theme-override.json` remains the no-DB demo fallback. Read path is DB-first when `DATABASE_URL` is set.
- [ ] On-demand revalidation or ISR for published themes.
- [ ] Custom font upload (self-hosted WOFF2) if required.
- [x] Multi-tenancy decision — **out of scope** for the Community Edition, single-org by design (§11).

**Phase 4 notes (2026-08-13):**

- **Corporate blocks** live in `src/components/sections/` as server components that fetch their own content via `getCorporateContent()` (data-service only — same rule as every section) and render **nothing** when a content list is empty, so production before the DB query lands degrades gracefully.
- **Preset-driven layout swap:** `ThemePreset` gained an optional `layout`; the two corporate presets (`corp-indigo`, `corp-emerald`) ship a default homepage stack (search-centric hero + features → testimonials → pricing → contact-map). The editor's `applyPreset` applies it, so picking a corporate preset visibly switches the homepage to the corporate blocks — gov presets keep the current layout.
- **Copy split:** item copy (feature blurbs, quotes, tiers) is bilingual mock content in `mock-data.ts`; section chrome (eyebrow/title/subtitle/CTAs) lives in the new `corporate` dictionary block (th + en).

---

## 13. Risks & open decisions

| # | Risk / decision | Mitigation / default |
|---|---|---|
| 1 | **FOUC / token cascade order** (`html:root` vs `:root` in globals.css) | `html:root` specificity + screenshot verification in Phase 1 gate |
| 2 | **Static generation vs live theme edits** — public site is SSG; editor publish needs rebuild/revalidation | Phase 1–3: explicit "publish rebuilds" in editor; Phase 4: ISR/on-demand revalidation |
| 3 | **Font bundle growth** from preloading 4 families | Monitor `next build` output; subset via self-hosted fonts if needed |
| 4 | **`rounded-full` pills won't change with the sharp preset** | Documented as intentional; editor copy explains radius applies to surfaces, not pills |
| 5 | **Editor must never bypass `react-hooks/set-state-*` lint** | Draft state from user input only; preview tokens via `<style>`, not effects |
| 6 | **Admin route security** | Editors and `saveTheme`/`saveSiteConfig`/`sendNotification`/`POST /api/covers` are gated by an admin session (`getAdminSession()` in `src/lib/auth-guard.ts`, Better Auth role `admin`) — same policy across all admin surfaces |
| 7 | **Corporate mode has no content backend** | Phase 4 blocks read mock content; content management explicitly out of scope |
| 8 | **Multi-tenant routing** | **Not supported** — CE is single-org by design (§11); no org key in the data model (`web_config` is one fixed row) |

---

## 14. Definition of done (acceptance criteria)

Merged requirements from Note2 + Note3, each verifiable:

1. **Color & typography:** Changing `tokens` in `mockTheme` re-tints the whole site (homepage, header, footer, ITA portal, news, e-services) without touching components. Sarabun/Kanit/Prompt selectable. Light + dark palettes both work.
2. **Accessibility:** High-contrast toggle still works and is not overridden by tokens; built-in accessible palettes pass `validateTheme` (AA).
3. **Hero presets:** All three `heroStyle` values render correctly and keep existing a11y behavior (carousel play/pause, reduced-motion, Suspense-wrapped `SearchBox`).
4. **Section builder:** `layout.sections` order/visibility controls the homepage; unknown types render nothing; default config is pixel-identical to today's homepage.
5. **Data discipline:** All theme data flows through `getOrgTheme()`; no UI import of `mock-data.ts`; new user-facing strings exist in both `th.json` and `en.json`.
6. **Quality gates:** `npm run lint`, `npm run build` (type-check + static prerender of all routes incl. new heroes/sections), screenshot diff for `/th`, `/en` (desktop + mobile, light + dark) — no regressions.
7. **Docs:** `AGENTS.md` directory map + `src/app/sitemap.ts` + nav/URL helpers updated for the admin route and any new static pages.
