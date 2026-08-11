"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { getNavLinks, isNavLinkActive } from "@/lib/nav";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Desktop navigation links (lg+). Client-side so the active route gets a
 * persistent gold underline + `aria-current="page"` (mirrors BottomNav's
 * pathname matching via `isNavLinkActive`).
 */
export function HeaderNav({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const pathname = usePathname();
  const links = getNavLinks(lang, dict);

  return (
    <nav aria-label={dict.nav.main} className="hidden items-center gap-0.5 lg:flex">
      {links.map((link) => {
        const active = isNavLinkActive(link.href, pathname, lang);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-gold after:transition-transform after:duration-300",
              active
                ? "text-primary after:scale-x-100"
                : "text-muted-foreground after:scale-x-0 hover:text-foreground hover:after:scale-x-100",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
