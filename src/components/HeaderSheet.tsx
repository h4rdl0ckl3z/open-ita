"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Mail, Menu, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { IndicatorCountBadge } from "./ita/IndicatorCountBadge";
import { AccessibilityControls } from "./AccessibilityControls";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { OrgLogo } from "./OrgLogo";
import { NotificationBell } from "./NotificationBell";
import { ThemeToggle } from "./ThemeToggle";
import { UserButton } from "./auth/user/user-button";
import { AdminUserMenuLink } from "./auth/user/admin-menu-link";
import { SITE_CONFIG } from "@/lib/config";
import { getLocalizedText } from "@/lib/i18n-utils";
import { cn } from "@/lib/utils";
import { isNavLinkActive, type NavLink } from "@/lib/nav-link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export function HeaderSheet({
  dict,
  lang,
  indicatorCount,
  links,
}: {
  dict: Dictionary;
  lang: Locale;
  /** Total ITA indicators (41) — shown as a count badge on the ITA item. */
  indicatorCount: number;
  /** Main menu — resolved by the layout from `sys_navigation`. */
  links: NavLink[];
}) {
  const [open, setOpen] = useState(false);
  // ITA submenu disclosure (mirrors the desktop dropdown on mobile).
  const [itaOpen, setItaOpen] = useState(false);
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="size-10 xl:hidden"
          aria-label={dict.nav.menu}
        >
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80" closeLabel={dict.nav.close}>
        <SheetHeader>
          <div className="flex items-center gap-3">
            <OrgLogo className="size-9" />
            <div>
              <SheetTitle className="text-left">
                {getLocalizedText(SITE_CONFIG.orgShort, lang)}
              </SheetTitle>
              <p className="text-xs text-muted-foreground">
                {getLocalizedText(SITE_CONFIG.orgName, lang)}
              </p>
            </div>
          </div>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col gap-3 px-4">
          <div className="flex flex-col gap-1">
            {links.map((link) => {
              const active = isNavLinkActive(link.href, pathname, lang, link.children);
              // Links with children (the ITA item) render as an expandable
              // submenu instead of a plain link.
              if (link.children?.length) {
                const childActive = link.children.some((child) =>
                  isNavLinkActive(child.href, pathname, lang),
                );
                const expanded = itaOpen || childActive;
                return (
                  <div key={link.href} className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => setItaOpen((value) => !value)}
                      aria-expanded={expanded}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                        active
                          ? "bg-navy text-white"
                          : "text-foreground hover:bg-muted",
                      )}
                    >                        <span className="flex min-w-0 items-center gap-2">
                          {link.label}
                          <IndicatorCountBadge count={indicatorCount} />
                        </span>
                      <ChevronDown
                        className={cn(
                          "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                          expanded && "rotate-180",
                        )}
                        aria-hidden
                      />
                    </button>
                    {expanded && (
                      <div className="ml-4 flex flex-col gap-1 border-l border-border pl-3">
                        {link.children.map((child) => {
                          const childCurrent = isNavLinkActive(child.href, pathname, lang);
                          return (
                            <SheetClose
                              key={child.href}
                              asChild
                              // Renders an <a> (Link), not a <button> — opt out
                              // of the native-button semantics Base UI would add.
                              nativeButton={false}
                            >
                              <Link
                                href={child.href}
                                aria-current={childCurrent ? "page" : undefined}
                                className={cn(
                                  "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                                  childCurrent
                                    ? "bg-navy text-white"
                                    : "text-foreground hover:bg-muted",
                                )}
                              >
                                {child.label}
                              </Link>
                            </SheetClose>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <SheetClose
                  key={link.href}
                  asChild
                  // Renders an <a> (Link), not a <button> — opt out of the
                  // native-button semantics Base UI would add.
                  nativeButton={false}
                >
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                      active
                        ? "bg-navy text-white"
                        : "text-foreground hover:bg-muted",
                    )}
                  >
                    {link.label}
                  </Link>
                </SheetClose>
              );
            })}
          </div>
          <div className="mt-3 flex flex-col items-center gap-4 border-t border-border pt-4">
            <AccessibilityControls dict={dict} />
            <div className="flex items-center gap-3">
              <NotificationBell dict={dict} lang={lang} />
              {/* Account / sign-in — icon-only avatar on mobile, with the
                  role-gated admin entry (non-user roles). */}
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
              <ThemeToggle dict={dict} />
              <LanguageSwitcher currentLang={lang} dict={dict} />
            </div>
          </div>
        </nav>
        <SheetFooter className="border-t border-border">
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <a
              href={`tel:${SITE_CONFIG.contact.phone}`}
              className="flex items-center gap-2 hover:text-foreground"
            >
              <Phone className="size-4 text-primary" aria-hidden />
              {SITE_CONFIG.contact.phone}
            </a>
            <a
              href={`mailto:${SITE_CONFIG.contact.email}`}
              className="flex items-center gap-2 hover:text-foreground"
            >
              <Mail className="size-4 text-primary" aria-hidden />
              {SITE_CONFIG.contact.email}
            </a>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
