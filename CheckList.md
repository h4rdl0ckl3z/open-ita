Here is a consolidated English version covering the **Government Website Standard Version 3.0 (Gov Web 3.0)**, the **e-Service Design Guidelines**, the **WCAG 2.1 Level AA Checklist**, the **Local Administrative Organization (LAO) Menu Structure**, and the **Homepage Architecture**.

---

### Government Website Standard Version 3.0 (Gov Web 3.0)

Gov Web 3.0, established by ETDA and DGA, focuses on creating **Citizen-Centric**, accessible, and secure digital platforms.

**Core Pillars:**

* **Security & Privacy:** Enforced HTTPS, PDPA compliance notices, and Cookie Consent Management.
* **Web Accessibility (WCAG 2.1 AA):** Equal access for screen readers, high color contrast, and font size adjustment.
* **Responsive Design:** Seamless layout adaptation across mobile, tablet, and desktop screens.
* **Open Government Data:** Integration with open data portals and APIs for transparency.

---

### e-Service Menu Design Guidelines

1. **High Visibility:** Position e-Services above the fold on the homepage.
2. **User-Centric Grouping:** Categorize by audience (Citizens vs. Businesses) or Life Events (e.g., paying taxes, applying for permits).
3. **Clear Naming & Guidance:** Use plain, non-legal language. Provide clear prerequisites, fees, processing times, and real-time service status (e.g., *100% Online* vs. *In-Person Verification Required*).
4. **Single Sign-On (SSO):** Support national digital ID authentication (such as ThaID).

---

### WCAG 2.1 Level AA Checklist for e-Services

**Status:** items marked `[x]` are implemented in the current codebase; `[ ]` items are deferred (no such content/feature exists yet).

**1. Perceivable**

* [x] **Text Alternatives:** Decorative icons use `aria-hidden`; logos are inline SVG; no content `<img>` exists without `alt`.
* [ ] **Captions:** No video content on the site yet — add captions/transcripts when media is introduced.
* [x] **Color Contrast:** `--muted-foreground` darkened for ≥ 4.5:1 on the warm paper background; `.high-contrast` mode deepens muted text and brightens low-opacity white-on-navy text.
* [x] **Text Resizing:** A−/A/A+ controls scale `html` font-size (rem-based UI) — text scales up to 200%+ without breaking layout. Controls are mounted in the header utility bar (lg+), the footer utility bar, and the mobile sheet (Gov Web 3.0 homepage architecture: header *and* footer).

**2. Operable**

* [x] **Keyboard Navigation:** All controls are native `<button>`/`<a>` elements; the mobile sheet uses radix focus management; full tab order across menus, filters and cards.
* [x] **No Keyboard Trap:** No custom modals; the radix Sheet manages focus entry/exit.
* [x] **Focus Visible:** `focus-visible:outline-*` on every custom control (chips, cards, carousel, a11y buttons, sheet trigger).
* [x] **Touch Target Size:** Search box and icon buttons are `h-10`/`size-10` (40px+), small buttons `min-h-9`; carousel controls are `size-9` with adequate spacing (verify remaining ones if strict 44px is required). The homepage ITA dashboard filter chips are `h-8` (32px) with `gap-1.5` spacing — acceptable for a secondary control row, bump to `min-h-9` if strict 44px is required.
* [x] **Adjustable Timing:** No session timeouts; the only auto-timing is the promo carousel, which has explicit Play/Pause and auto-disables for `prefers-reduced-motion` (WCAG 2.1 SC 2.3.3).

**3. Understandable**

* [x] **Language Declaration:** `<html lang="th">` / `<html lang="en">` set per locale.
* [x] **Form Labels:** The only form inputs are the header/mobile search box and the homepage dashboard indicator search — both carry an explicit `aria-label` (never placeholder-only).
* [ ] **Error Identification:** No validated forms yet — implement inline errors when interactive forms are added.
* [ ] **Error Prevention:** No legal/financial submission forms yet — add confirmation steps when they are.

**4. Robust**

* [x] **ARIA Attributes:** `aria-pressed`, `aria-current`, `aria-expanded`, `aria-label`, `aria-roledescription="carousel"`, `role="status"` and semantic HTML used across custom UI.

---

### e-Service Menu Structure for Local Administrative Organizations (LAO)

```
[e-Service Main Hub]
├── 1. Citizen Services
│   ├── Local Tax Payments (Land & Building, Signage Tax)
│   ├── Waste & Sanitation Fee Payments
│   ├── Social Welfare Registration (Elderly, Disability, Newborn Grants)
│   └── General Requests & Complaints (Tree Trimming, Public Lighting Repairs)
├── 2. Business Services
│   ├── Commercial Health & Safety Licenses (Food Establishments, Auto Shops)
│   └── Building & Construction Permits
└── 3. Tracking & Support
    ├── Application Status Tracking (e-Tracking via ID/Reference Number)
    ├── Online Payment Gateway (e-Payment via QR PromptPay)
    └── Service Manuals & Fee Schedules

```

---

### Standard Homepage Architecture

| Section | Key Elements & Features |
| --- | --- |
| **Header Section** | Agency logo, TH/EN language switch, accessibility controls (font scale, high contrast mode), site search box, and primary navigation links. |
| **Hero / First Fold** | Promotional banners (with WCAG-compliant Play/Pause controls) and quick-access buttons for top e-Services. |
| **Main Content** | Categorized e-Service hubs, public news, procurement/bidding announcements (e-GP), job openings, and agency overview links. |
| **Footer Section** | Contact details, office address, map location, social media links, site statistics, Sitemap, Privacy Policy, and Terms of Use. |

**Implementation status:** all four sections are implemented in the current homepage — **Header Section** (utility bar with TH/EN switch, accessibility controls and site search + primary nav with an **ITA dropdown** for `/ita` and `/ita-portal`), **Hero / First Fold** (promo carousel with WCAG-compliant Play/Pause + the e-Services quick-access grid `EServicesPreview`), **Main Content** (categorized e-Service hubs → public news → **e-GP procurement announcements** → **job openings** → agency contact CTA, in `ItaNews`, `HomeAnnouncements`, `ItaCta`), and the **Footer Section** (contact, OSM map, social links, site statistics, sitemap, privacy & terms). The ITA transparency content (41-indicator dashboard, document archive, process) lives on the dedicated `/ita-portal` page, reachable from the header ITA dropdown.