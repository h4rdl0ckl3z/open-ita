"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderOpen,
  Home,
  Landmark,
  MonitorSmartphone,
  Newspaper,
  Phone,
  type LucideIcon,
} from "lucide-react";

import { getNavLinks } from "@/lib/nav";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

function iconFor(href: string, lang: Locale): LucideIcon {
  if (href === `/${lang}#top`) return Home;
  if (href === `/${lang}/eservices`) return MonitorSmartphone;
  if (href === `/${lang}/ita`) return Landmark;
  if (href === `/${lang}#documents`) return FolderOpen;
  if (href === `/${lang}/news`) return Newspaper;
  return Phone;
}

/**
 * Fixed bottom navigation for phones/tablets (< `lg`) — the desktop equivalent
 * is the header nav. Reuses `getNavLinks` (same localized links as the header
 * and mobile sheet); real routes highlight by pathname, homepage anchors stay
 * unhighlighted. `pb-safe` keeps the items clear of the home indicator.
 */
export function BottomNav({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const pathname = usePathname();
  const links = getNavLinks(lang, dict);

  function isActive(href: string): boolean {
    // Real routes highlight by exact path or child path (/ita, /ita/o33); the
    // home link matches the exact home route; homepage anchors (#documents,
    // #contact) stay unhighlighted.
    if (href === `/${lang}/eservices`) {
      return (
        pathname === `/${lang}/eservices` ||
        pathname.startsWith(`/${lang}/eservices/`)
      );
    }
    if (href === `/${lang}/ita`) {
      return pathname === `/${lang}/ita` || pathname.startsWith(`/${lang}/ita/`);
    }
    if (href === `/${lang}/news`) {
      return pathname === `/${lang}/news` || pathname.startsWith(`/${lang}/news/`);
    }
    if (href === `/${lang}#top`) return pathname === `/${lang}`;
    return false;
  }

  return (
    <nav
      aria-label={dict.nav.bottom}
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
    >
      <div className="flex items-stretch border-t border-border/70 bg-background/90 pb-safe backdrop-blur-md">
        {links.map((link) => {
          const Icon = iconFor(link.href, lang);
          const active = isActive(link.href);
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
              <span className="leading-none">{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
