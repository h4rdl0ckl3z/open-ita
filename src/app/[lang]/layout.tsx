import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Geist_Mono, Noto_Sans_Thai, Noto_Serif_Thai } from "next/font/google";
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
import { PwaRegister } from "@/components/PwaRegister";
import { getDictionary } from "@/i18n/request";
import { isLocale } from "@/i18n/config";
import { a11yInitScript } from "@/lib/accessibility";
import { SITE_CONFIG } from "@/lib/config";
import { getOrgStats } from "@/lib/data-service";
import { orgJsonLd } from "@/lib/seo";
import { themeInitScript } from "@/lib/theme";

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-noto-serif-thai",
  subsets: ["latin", "thai"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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

  return (
    <html
      lang={currentLang}
      // The inline script below sets the theme class before React hydrates,
      // so suppress the (unavoidable) class attribute mismatch on <html>.
      suppressHydrationWarning
      className={`${notoSansThai.variable} ${notoSerifThai.variable} ${geistMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <head>
        {/* Runs pre-paint to apply the saved/system theme (see lib/theme.ts). */}
        <InlineScript id="theme-init" html={themeInitScript} />
        {/* Runs pre-paint to apply saved accessibility preferences (see lib/accessibility.ts). */}
        <InlineScript id="a11y-init" html={a11yInitScript} />
        {/* Runs pre-paint to hide the consent banner when a choice was stored. */}
        <InlineScript id="consent-init" html={consentInitScript} />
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
        <main id="main" className="flex-1">{children}</main>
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
