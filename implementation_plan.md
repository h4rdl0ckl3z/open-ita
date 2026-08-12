# Implement PWA (Progressive Web App) for OpenITA

We will upgrade the OpenITA platform into a Progressive Web App (PWA) following the Next.js guidelines. This will allow citizens and officials to install the portal directly on their mobile/desktop home screens.

## User Review Required

> [!WARNING]
> PWA functionality has different levels of complexity. Please review the open questions below before we proceed.

## Open Questions

> [!IMPORTANT]
> 1. **Scope of Implementation:** Do you want to implement the **Full Push Notification** system (which requires generating VAPID keys, installing the `web-push` library, and simulating a database to store user subscriptions), OR do you want to start with the **Core PWA Foundation** (Installable app to Home Screen, Manifest, and basic offline fallback)?
> 2. **Icons:** PWA requires 192x192 and 512x512 PNG icons. I can generate these from your existing `src/app/icon.svg`. Is that acceptable?
> 3. **Offline Support:** The guide mentions using [Serwist](https://github.com/serwist/serwist) for robust offline caching. Shall we integrate Serwist to ensure the ITA documents and e-GP lists are available even when offline?

## Proposed Changes

---

### Core PWA Configuration
- Configure the Web App Manifest and PWA metadata.

#### [NEW] `src/app/manifest.ts`
- Create the Next.js dynamic manifest returning `MetadataRoute.Manifest`.
- Configure `display: 'standalone'`, theme colors matching `globals.css` (`#0f172a` for navy, `#ffffff` for light), and point to the generated icons.

---

### Assets
- Generate standard PWA PNG icons from the existing SVG.

#### [NEW] `public/icon-192x192.png`
#### [NEW] `public/icon-512x512.png`
- (Will generate using a temporary node script based on `src/app/icon.svg`)

---

### Service Worker & Install Prompt
- Create the service worker script and the install prompt UI.

#### [NEW] `src/lib/service-worker.js` (or Serwist config)
- Depending on your answer to the Open Questions, this will either be a basic Push Notification handler or a Serwist offline-caching service worker.

#### [NEW] `src/components/InstallPrompt.tsx`
- Implement the cross-platform PWA Install Prompt component.
- For iOS, show the "share -> Add to Home Screen" instructions.
- Mount this in `src/app/[lang]/layout.tsx` (e.g., inside the Utility bar or Mobile Sheet).

---

### Security Headers
- Ensure the Service Worker is secure and not cached.

#### [MODIFY] `next.config.ts`
- Append the Service Worker specific headers (`Cache-Control: no-cache`, etc.) to the existing Gov Web 3.0 security headers.

## Verification Plan

### Automated Tests
- `npm run build` to ensure the manifest and layout changes build successfully.
- `npx tsc --noEmit` to verify type safety.

### Manual Verification
- Run `npm run dev` and open Chrome DevTools (Application -> Manifest) to verify the PWA is installable.
- Verify that the Service Worker registers successfully without security header violations.
