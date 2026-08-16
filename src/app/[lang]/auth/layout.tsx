import Link from "next/link";

import { OrgLogo } from "@/components/OrgLogo";
import { Providers } from "@/components/providers";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getDictionary, getLocale } from "@/i18n/request";
import { SITE_CONFIG } from "@/lib/config";
import { getLocalizedText } from "@/lib/i18n-utils";
import { navUrl } from "@/lib/nav-url";

/**
 * Standalone auth shell — deliberately separate from the public site chrome
 * rendered by the `(site)` route group layout. Auth pages (`/[lang]/auth/*`)
 * get a focused, full-viewport screen: the org brand up top, the auth view
 * centered, and a back-to-home link below. No header, sidebar, footer, bottom
 * nav, floating actions or consent banner.
 *
 * Mounts the auth provider tree with locale-scoped `basePaths` so Better Auth
 * UI views link to the current language (e.g. `/th/auth/sign-up`).
 */
export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <div className="flex min-h-svh flex-col">
      {/* Brand */}
      <header className="flex items-center justify-center pt-10 sm:pt-12">
        <Link
          href={navUrl("home", lang)}
          className="group flex items-center gap-3"
        >
          <OrgLogo className="transition-transform duration-300 group-hover:scale-105" />
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight">
              {getLocalizedText(SITE_CONFIG.orgShort, lang)}
            </span>
            <span className="hidden text-xs text-muted-foreground sm:block">
              {getLocalizedText(SITE_CONFIG.orgName, lang)}
            </span>
          </span>
        </Link>
      </header>

      {/* Auth view — the page renders the eyebrow/title/subtitle + card. */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
        <TooltipProvider>
          <Providers
            lang={lang}
            basePaths={{
              auth: `/${lang}/auth`,
              settings: `/${lang}/settings`,
            }}
          >
            {children}
          </Providers>
        </TooltipProvider>
      </main>

      {/* Back to the site */}
      <footer className="flex items-center justify-center pb-8">
        <Link
          href={navUrl("home", lang)}
          className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          {dict.auth.signIn.back}
        </Link>
      </footer>
    </div>
  );
}
