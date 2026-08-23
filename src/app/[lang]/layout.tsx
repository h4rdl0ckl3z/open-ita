import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";

import "../globals.css";
import { consentInitScript } from "@/components/CookieConsent";
import { InlineScript } from "@/components/InlineScript";
import { getDictionary } from "@/i18n/request";
import { isLocale } from "@/i18n/config";
import { a11yInitScript } from "@/lib/accessibility";
import { SITE_CONFIG } from "@/lib/config";
import {
  getActiveThemeSettings,
  getOrgTheme,
} from "@/lib/data-service";

// Revalidate the root layout every 60 seconds so theme tokens injected
// in <head> reflect DB edits (theme/site-config/web-settings) without
// requiring a full rebuild.
export const revalidate = 60;
import { fontVariableClasses, geistMono } from "@/lib/fonts";
import { orgJsonLd } from "@/lib/seo";
import { themeInitScript } from "@/lib/theme";
import { themeSettingsToCss, tokensToCss } from "@/lib/theme-engine";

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
    applicationName: SITE_CONFIG.name,
    // iOS home-screen web app (Safari ignores the manifest for these) + the
    // legacy Android / Windows (Edge pinned tile) equivalents — makes the
    // PWA installable and themed consistently on every OS.
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: SITE_CONFIG.name,
    },
    formatDetection: {
      telephone: false,
    },
    icons: {
      // PNG (not icon.svg): the SVG referenced before doesn't ship in public/,
      // and PNG is understood by every favicon consumer on every OS.
      icon: "/icons/icon-192x192.png",
      apple: "/icons/apple-touch-icon.png",
    },
    other: {
      "msapplication-TileColor": "#131f45",
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#131f45" },
  ],
};

/**
 * Root layout for every `/[lang]` route. Owns only the document shell (html,
 * body, pre-paint inline scripts and theme tokens). The public site chrome
 * (header, sidebar, footer, bottom nav, …) lives in the `(site)` route group
 * below this segment, and the standalone auth pages get their own layout in
 * `auth/layout.tsx` — so the two trees render independently of each other.
 */
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentLang = await lang();
  if (!isLocale(currentLang)) notFound();
  // Theme Engine: fetch the active theme for token injection. The
  // `theme_settings` row with `is_active = true` (DB-switchable layer) takes
  // precedence; without one the editor-published `web_config` theme applies.
  // All selectable font variables are applied on <html>: next/font emits
  // every family's @font-face rule into the CSS bundle regardless, and files
  // download only when a rendered element actually uses the family — so this
  // costs no extra downloads and lets the theme editor preview any font live.
  const [themeSettingsConfig, theme] = await Promise.all([
    getActiveThemeSettings(),
    getOrgTheme(),
  ]);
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
            flash of the default theme (see lib/theme-engine.ts). Prefers the
            active `theme_settings` row (DB-switchable via `is_active`);
            falls back to the editor-published `web_config` theme. With
            neither, the globals.css defaults apply. */}
        {themeSettingsConfig ? (
          <style id="theme-tokens" data-theme-source="settings">
            {themeSettingsToCss(themeSettingsConfig)}
          </style>
        ) : theme ? (
          <style id="theme-tokens" data-theme-version={theme.version}>
            {tokensToCss(theme)}
          </style>
        ) : null}
      </head>
      <body className="flex min-h-svh flex-col bg-background text-foreground">
        <Script
          id="org-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(orgJsonLd(currentLang)),
          }}
        />
        {/* The site chrome (skip link, demo banner, header, footer, …) is
            rendered by the (site) route group layout; auth renders its own
            chrome via auth/layout.tsx. */}
        {children}
      </body>
    </html>
  );
}
