import Link from "next/link";
import { Suspense } from "react";

import { AccessibilityControls } from "./AccessibilityControls";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { OrgLogo } from "./OrgLogo";
import { HeaderSheet } from "./HeaderSheet";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";
import { SITE_CONFIG } from "@/lib/config";
import { getNavLinks } from "@/lib/nav";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export function Header({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const links = getNavLinks(lang, dict);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-4 lg:h-16">
          {/* Brand */}
          <Link href={`/${lang}#top`} className="group flex min-w-0 items-center gap-3">
            <OrgLogo className="transition-transform duration-300 group-hover:scale-105" />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-sm font-bold tracking-tight">
                {SITE_CONFIG.orgShort[lang]}
              </span>
              <span className="hidden truncate text-xs text-muted-foreground sm:block">
                {SITE_CONFIG.orgName[lang]}
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="relative rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gold after:transition-transform after:duration-300 hover:text-foreground hover:after:scale-x-100"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Suspense: SearchBox reads ?q= via useSearchParams — the boundary
                keeps static routes prerendered and the fallback reserves space.
                NOTE: must stay `lg:flex`, not `lg:block` — tailwind-merge drops
                SearchBox's base `flex` when a bare `hidden` is present, and a
                later `block` would collapse the pill's row layout on desktop. */}
            <Suspense
              fallback={
                <div className="hidden h-10 w-52 lg:flex" aria-hidden />
              }
            >
              <SearchBox dict={dict} className="hidden w-52 lg:flex" />
            </Suspense>
            {/* Accessibility controls (text size + high contrast) — desktop;
                also available in the mobile sheet below xl. */}
            <div className="hidden xl:flex">
              <AccessibilityControls dict={dict} />
            </div>
            <ThemeToggle dict={dict} />
            {/* Hidden on phones — it's also in the mobile sheet. */}
            <div className="hidden sm:block">
              <LanguageSwitcher currentLang={lang} dict={dict} />
            </div>
            <HeaderSheet dict={dict} lang={lang} />
          </div>
        </div>

        {/* Mobile search row — always visible below lg */}
        <div className="pb-2.5 lg:hidden">
          <Suspense
            fallback={<div className="h-10 w-full" aria-hidden />}
          >
            <SearchBox dict={dict} className="w-full" />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
