"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Landmark,
  MonitorSmartphone,
  Newspaper,
  Phone,
  Scale,
  type LucideIcon,
} from "lucide-react";

import { IndicatorCountBadge } from "./ita/IndicatorCountBadge";
import { isNavLinkActive, type NavLink } from "@/lib/nav-link";
import { resolveNavIcon } from "@/lib/nav-icons";
import { navUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

function iconFor(href: string, lang: Locale): LucideIcon {
  if (href === navUrl("home", lang)) return Home;
  if (href === navUrl("eservices", lang)) return MonitorSmartphone;
  if (href === navUrl("itaPortal", lang)) return Landmark;
  if (href === navUrl("egp", lang)) return Scale;
  if (href === navUrl("news", lang)) return Newspaper;
  return Phone;
}

/**
 * Fixed bottom navigation for phones/tablets (< `lg`) — the desktop equivalent
 * is the header nav. Reuses `getNavLinks` (same localized links as the header
 * and mobile sheet); real routes highlight by pathname, homepage anchors stay
 * unhighlighted. `pb-safe` keeps the items clear of the home indicator.
 */
export function BottomNav({
  dict,
  lang,
  indicatorCount,
  navLinks,
}: {
  dict: Dictionary;
  lang: Locale;
  /** Total ITA indicators (41) — shown as a count badge on the ITA item. */
  indicatorCount: number;
  /** Main menu — resolved by the layout from `sys_navigation`. */
  navLinks: NavLink[];
}) {
  const pathname = usePathname();
  const links = navLinks;

  return (
    <nav
      aria-label={dict.nav.bottom}
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
    >
      <div className="flex items-stretch border-t border-border/70 bg-background/90 pb-safe backdrop-blur-md">
        {links.map((link) => {
          // DB icon wins; the href heuristic covers unset / unknown keys.
          const Icon = resolveNavIcon(link.icon, iconFor(link.href, lang));
          // Pass children so the ITA item also lights up on /ita-portal.
          const active = isNavLinkActive(link.href, pathname, lang, link.children);
          // The ITA item is the only dropdown parent in the bottom nav.
          const isIta = Boolean(link.children?.length);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <span
                  aria-hidden
                  className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-primary"
                />
              )}
              <Icon
                className={cn(
                  "size-5 transition-transform duration-300",
                  active && "scale-105",
                )}
                aria-hidden
              />
              <span className="flex items-center gap-1 leading-none">
                {link.label}
                {isIta && <IndicatorCountBadge count={indicatorCount} />}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
