import Link from "next/link";
import { Suspense } from "react";

import { AccessibilityControls } from "./AccessibilityControls";
import { HeaderNav } from "./HeaderNav";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { OrgLogo } from "./OrgLogo";
import { HeaderSheet } from "./HeaderSheet";
import { SearchBox } from "./SearchBox";
import { NotificationBell } from "./NotificationBell";
import { ThemeToggle } from "./ThemeToggle";
import { UserButton } from "./auth/user/user-button";
import { AdminUserMenuLink } from "./auth/user/admin-menu-link";
import { SITE_CONFIG } from "@/lib/config";
import { getLocalizedText } from "@/lib/i18n-utils";
import { navUrl } from "@/lib/nav-url";
import type { NavLink } from "@/lib/nav-link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Two-tier Gov Web 3.0 header:
 * 1. Utility bar (md+): accessibility controls, theme and language switcher.
 * 2. Main bar: brand, desktop nav (lg+) and a wider search box; the mobile
 *    sheet trigger takes over below lg.
 */
export function Header({
  dict,
  lang,
  indicatorCount,
  navLinks,
}: {
  dict: Dictionary;
  lang: Locale;
  /** Total ITA indicators (41) — shown as a count badge on the ITA nav item. */
  indicatorCount: number;
  /** Main menu — resolved by the layout from `sys_navigation`. */
  navLinks: NavLink[];
}) {
  return (
    // <header className="fixed w-full top-0 z-40 border-b border-border/70 bg-background/85 shadow-sm backdrop-blur-md">
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 shadow-sm backdrop-blur-md">
      {/* Utility bar — lg+ only (also in the mobile sheet below lg) */}
      <div className="hidden border-b border-border/60 bg-muted/50 lg:block">
        <div className="mx-auto flex h-11 w-full max-w-6xl items-center justify-end gap-3 px-4 sm:px-6">
          <AccessibilityControls dict={dict} />
          <span className="h-5 w-px bg-border" aria-hidden />
          <ThemeToggle dict={dict} />
          <span className="h-5 w-px bg-border" aria-hidden />
          <LanguageSwitcher currentLang={lang} dict={dict} />
          <span className="h-5 w-px bg-border" aria-hidden />
          <NotificationBell dict={dict} lang={lang} />
          <span className="h-5 w-px bg-border" aria-hidden />
          {/* Account / sign-in — session-aware dropdown (avatar + label),
              localized by the auth provider (เข้าสู่ระบบ / บัญชี). Sized to
              match the theme toggle so the utility bar stays uniform. The
              role-gated admin entry links to /[lang]/admin for non-user
              roles (superAdmin, officer, …). */}
          <UserButton
            size="icon"
            className="size-10"
            links={[
              <AdminUserMenuLink
                key="admin"
                lang={lang}
                label={dict.admin.dashboard.roleAdmin}
              />,
            ]}
          />
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        {/* Main bar — brand, desktop nav (lg+) and the wider search box;
            the mobile sheet trigger takes over below lg. */}
        <div className="flex h-14 items-center justify-between gap-4 lg:h-16">
          {/* Brand */}
          <Link
            href={navUrl("home", lang)}
            className="group flex min-w-0 items-center gap-3"
          >
            <OrgLogo className="transition-transform duration-300 group-hover:scale-105" />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-sm font-bold tracking-tight sm:text-base">
                {getLocalizedText(SITE_CONFIG.orgShort, lang)}
              </span>
              <span className="hidden truncate text-xs text-muted-foreground sm:block">
                {getLocalizedText(SITE_CONFIG.orgName, lang)}
              </span>
            </span>
          </Link>

          {/* Desktop nav (lg+) */}
          <HeaderNav
            dict={dict}
            lang={lang}
            indicatorCount={indicatorCount}
            links={navLinks}
          />

          {/* Desktop search — wider than before so the placeholder never clips.
              Suspense boundary keeps static routes prerendered. */}
          <div className="flex shrink-0 items-center gap-2">
            <Suspense
              fallback={
                <div className="hidden h-10 w-64 lg:flex 2xl:w-80" aria-hidden />
              }
            >
              <SearchBox dict={dict} className="hidden w-64 lg:flex 2xl:w-80" />
            </Suspense>
            {/* Hidden on desktop — it's in the utility bar / sheet. */}
            <HeaderSheet
              dict={dict}
              lang={lang}
              indicatorCount={indicatorCount}
              links={navLinks}
            />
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
