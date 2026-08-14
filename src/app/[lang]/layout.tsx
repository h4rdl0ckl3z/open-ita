import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";

import "../globals.css";
import { BottomNav } from "@/components/BottomNav";
import { CookieConsent, consentInitScript } from "@/components/CookieConsent";
import { DemoBanner } from "@/components/DemoBanner";
import { FloatingActions } from "@/components/FloatingActions";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InlineScript } from "@/components/InlineScript";
import { InstallPrompt } from "@/components/InstallPrompt";
import { Sidebar } from "@/components/Sidebar";
import { PwaRegister } from "@/components/PwaRegister";
import { getDictionary } from "@/i18n/request";
import { isLocale } from "@/i18n/config";
import { a11yInitScript } from "@/lib/accessibility";
import { SITE_CONFIG } from "@/lib/config";
import { getIndicators, getOrgStats, getOrgTheme } from "@/lib/data-service";
import { fontVariableClasses, geistMono } from "@/lib/fonts";
import { orgJsonLd } from "@/lib/seo";
import { themeInitScript } from "@/lib/theme";
import { tokensToCss } from "@/lib/theme-engine";
import { TooltipProvider } from "@/components/ui/tooltip";

export async function generateStaticParams() {
  return [{ lang: "th" }, { lang: "en" }];
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const baseTitle = dict.meta.title;
  const description = dict.meta.description;

  // Page-level generateMetadata (via lib/seo.ts buildMetadata) overrides the
  // locale-aware Open Graph fields per route; the layout provides the base.
  return {
    metadataBase: new URL(SITE_CONFIG.siteUrl),
    title: {
      default: baseTitle,
      template: `%s | ${dict.meta.siteName}`,
    },
    description,
    keywords: [
      "ITA",
      "ความโปร่งใส",
      "อบต.",
      "องค์กรปกครองส่วนท้องถิ่น",
      "transparency",
      "Thai local government",
    ],
    robots: {
      index: true,
      follow: true,
    },
    manifest: "/manifest.webmanifest",
    icons: {
      icon: "/icon.svg",
      apple: "/icons/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#131f45" },
  ],
};

export default async function RootLayout({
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
  // Full O1–O41 indicator list — drives the site-wide ITA navigation sidebar
  // (Sidebar) that wraps every routed page below.
  const indicators = await getIndicators();

  // Theme Engine: fetch the active theme for token injection. All selectable
  // font variables are applied on <html>: next/font emits every family's
  // @font-face rule into the CSS bundle regardless, and files download only
  // when a rendered element actually uses the family — so this costs no extra
  // downloads and lets the theme editor preview any font live.
  const theme = await getOrgTheme();
  const fontVars = fontVariableClasses([
    "noto-sans",
    "noto-serif",
    "sarabun",
    "kanit",
    "prompt",
  ]);

  return (
    <html
      lang={currentLang}
      // The inline script below sets the theme class before React hydrates,
      // so suppress the (unavoidable) class attribute mismatch on <html>.
      suppressHydrationWarning
      className={`${geistMono.variable} ${fontVars.join(" ")} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <head>
        {/* Runs pre-paint to apply the saved/system theme (see lib/theme.ts). */}
        <InlineScript id="theme-init" html={themeInitScript} />
        {/* Runs pre-paint to apply saved accessibility preferences (see lib/accessibility.ts). */}
        <InlineScript id="a11y-init" html={a11yInitScript} />
        {/* Runs pre-paint to hide the consent banner when a choice was stored. */}
        <InlineScript id="consent-init" html={consentInitScript} />
        {/* Theme Engine tokens — server-rendered pre-paint so there is no
            flash of the default theme (see lib/theme-engine.ts). Rendered
            only when a theme is configured (demo mode); in production the
            globals.css defaults apply until a real theme query exists. */}
        {theme ? (
          <style id="theme-tokens" data-theme-version={theme.version}>
            {tokensToCss(theme)}
          </style>
        ) : null}
      </head>
      <body className="flex min-h-svh flex-col bg-background text-foreground">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          {dict.common.skipToContent}
        </a>
        <Script
          id="org-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(orgJsonLd(currentLang)),
          }}
        />
        {/* Shared page chrome (Gov Web 3.0): every page renders only its own
            content — the demo banner, header, main and footer live here. */}
        <DemoBanner dict={dict} />
        <Header
          dict={dict}
          lang={currentLang}
          indicatorCount={indicatorsTotal}
        />
        <main id="main" className="flex-1">
          {/* Site-wide ITA navigation sidebar (O1–O41) — the persistent app
              sidebar: a sticky accordion on desktop, a floating-button sheet
              drawer on mobile, beside the routed page content. Previously
              scoped to the /ita zone only. */}
          <Sidebar dict={dict} lang={currentLang} indicators={indicators}>
            <TooltipProvider>{children}</TooltipProvider>
          </Sidebar>
        </main>
        <Footer dict={dict} lang={currentLang} />
        {/* Mobile-only bottom navigation (hidden at lg+) */}
        <BottomNav
          dict={dict}
          lang={currentLang}
          indicatorCount={indicatorsTotal}
        />
        {/* Floating action buttons (report shortcut + scroll to top) */}
        <FloatingActions dict={dict} lang={currentLang} />
        {/* PWA service-worker registration (production only, renders nothing) */}
        <PwaRegister />
        {/* Cookie-consent banner (Gov Web 3.0 / PDPA) — hidden after a choice */}
        <CookieConsent dict={dict} lang={currentLang} />
        {/* Install-to-home-screen prompt (beforeinstallprompt / iOS hint) */}
        <InstallPrompt dict={dict} />
      </body>
    </html>
  );
}
