import { lang } from "next/root-params";
import { notFound } from "next/navigation";

import { BottomNav } from "@/components/BottomNav";
import { CookieConsent } from "@/components/CookieConsent";
import { DemoBanner } from "@/components/DemoBanner";
import { ChatWidget } from "@/components/ChatWidget";
import { FloatingActions } from "@/components/FloatingActions";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InstallPrompt } from "@/components/InstallPrompt";
import { PwaRegister } from "@/components/PwaRegister";
import { Providers } from "@/components/providers";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getDictionary } from "@/i18n/request";
import { isLocale } from "@/i18n/config";
import { getOrgStats, getSiteNavLinks } from "@/lib/data-service";

// Public pages are ISR with a 60s window: data-cache tags (news / pages /
// nav) invalidate them instantly on admin saves via `updateTag`, and the
// window self-heals stale content (e.g. build-time mocks or an empty DB at
// image build) so a fresh deployment picks up the seeded DB within a minute.
export const revalidate = 60;

/**
 * Public site chrome (Gov Web 3.0). Every page of the `(site)` route group
 * renders only its own content — the skip link, demo banner, full-width
 * header, main and footer live here. The ITA disclosure documents are
 * reached through their own surfaces (`/ita` documents hub, `/ita-portal`
 * dashboard, `/ita-reports` archive) via the header nav, so there is no
 * persistent app sidebar on the site. Wraps the routed content in the auth
 * provider tree with locale-scoped `basePaths` so Better Auth UI views link
 * to the current language (e.g. `/th/auth/sign-in`).
 *
 * Lives in a route group so the auth pages below this segment can opt out:
 * `/[lang]/auth/*` is served by `auth/layout.tsx`, which renders its own
 * standalone shell without any of this chrome.
 */
export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentLang = await lang();
  if (!isLocale(currentLang)) notFound();
  const dict = await getDictionary();
  // Total ITA indicators — passed to the header nav and the mobile bottom
  // nav, which both show a count badge on the ITA item.
  const { indicatorsTotal } = await getOrgStats();
  // Main menu — DB-driven from `sys_navigation`, falling back to the static
  // `getNavLinks()` when the table is empty (see getSiteNavLinks).
  const navLinks = await getSiteNavLinks(currentLang, dict);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        {dict.common.skipToContent}
      </a>
      <DemoBanner dict={dict} />
      {/* Auth provider tree wraps the header too, so the header's UserButton
          can read the session and open the sign-in/sign-up dropdown. */}
      <TooltipProvider>
        <Providers
          lang={currentLang}
          basePaths={{
            auth: `/${currentLang}/auth`,
            settings: `/${currentLang}/settings`,
          }}
        >
          <div className="flex min-h-svh flex-col">
            <Header
              dict={dict}
              lang={currentLang}
              indicatorCount={indicatorsTotal}
              navLinks={navLinks}
            />
            <main id="main" className="min-w-0 flex-1 pt-0">
              {children}
            </main>
          </div>
        </Providers>
      </TooltipProvider>
      <Footer dict={dict} lang={currentLang} navLinks={navLinks} />
      {/* Mobile-only bottom navigation (hidden at lg+) */}
      <BottomNav
        dict={dict}
        lang={currentLang}
        indicatorCount={indicatorsTotal}
        navLinks={navLinks}
      />
      {/* Q&A Chat widget — listens for the open-chat event from FloatingActions */}
      <ChatWidget />
      {/* Floating action buttons (report shortcut + scroll to top) */}
      <FloatingActions dict={dict} lang={currentLang} />
      {/* PWA service-worker registration (production only, renders nothing) */}
      <PwaRegister />
      {/* Cookie-consent banner (Gov Web 3.0 / PDPA) — hidden after a choice */}
      <CookieConsent dict={dict} lang={currentLang} />
      {/* Install-to-home-screen prompt (beforeinstallprompt / iOS hint) */}
      <InstallPrompt dict={dict} />
    </>
  );
}
