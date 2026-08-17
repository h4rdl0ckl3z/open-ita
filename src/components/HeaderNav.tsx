"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

import { IndicatorCountBadge } from "@/components/ita/IndicatorCountBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { isNavLinkActive, type NavLink } from "@/lib/nav-link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import { Button } from "./ui/button";

/**
 * Shared nav-item styling: text + persistent gold underline on the active
 * route (see `isNavLinkActive`). Reused by plain links and the ITA dropdown
 * trigger so the underline stays consistent across the desktop nav.
 */
const NAV_ITEM_CLASS =
  "relative rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-gold after:transition-transform after:duration-300 xl:px-2";

function navItemState(active: boolean) {
  return active
    ? "text-primary after:scale-x-100"
    : "text-muted-foreground after:scale-x-0 hover:text-foreground hover:after:scale-x-100";
}

/**
 * Desktop navigation links (lg+). Client-side so the active route gets a
 * persistent gold underline + `aria-current="page"` (mirrors BottomNav's
 * pathname matching via `isNavLinkActive`). Links with children (the ITA
 * item) render as a dropdown that opens on click (no hover-open): Esc /
 * outside click closes it, and arrow keys navigate the items (radix
 * DropdownMenu).
 */
export function HeaderNav({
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
  const pathname = usePathname();

  return (
    <nav aria-label={dict.nav.main} className="hidden items-center gap-0.5 xl:flex">
      {links.map((link) => {
        if (link.children?.length) {
          return (
            <NavDropdown
              key={link.href}
              link={link}
              pathname={pathname}
              lang={lang}
              indicatorCount={indicatorCount}
            />
          );
        }
        const active = isNavLinkActive(link.href, pathname, lang);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(NAV_ITEM_CLASS, navItemState(active))}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function NavDropdown({
  link,
  pathname,
  lang,
  indicatorCount,
}: {
  link: NavLink;
  pathname: string;
  lang: Locale;
  indicatorCount: number;
}) {
  const [open, setOpen] = useState(false);
  // The parent highlights when the route (or any child route) is active, so
  // the ITA item stays lit on /ita, /ita/o33 and /ita-portal.
  const active = isNavLinkActive(link.href, pathname, lang, link.children);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className={cn(
            NAV_ITEM_CLASS,
            "inline-flex cursor-pointer items-center gap-1",
            navItemState(active),
          )}
        >
          {link.label}
          <IndicatorCountBadge count={indicatorCount} />
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 transition-transform duration-200",
              open && "rotate-180",
            )}
            aria-hidden
          />
        </Button>
      </DropdownMenuTrigger>
      {/* sideOffset 0 keeps the menu flush with the trigger. Click-only
          open (radix handles click/outside/Esc/arrow-key interactions). */}
      <DropdownMenuContent align="start" sideOffset={0} className="min-w-52 p-1.5">
        {link.children!.map((child) => {
          const childActive = isNavLinkActive(child.href, pathname, lang);
          return (
            <DropdownMenuItem key={child.href} asChild>
              <Link
                href={child.href}
                aria-current={childActive ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium",
                  childActive
                    ? "bg-primary/10 text-primary"
                    : "text-foreground",
                )}
              >
                {child.label}
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
