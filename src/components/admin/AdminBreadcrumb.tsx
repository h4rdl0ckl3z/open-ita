"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { ChevronRight } from "lucide-react";

import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";

/**
 * Admin breadcrumb (shadcn `sidebar-06` style). Renders the current position
 * under the admin header — e.g. `Dashboard › E-Services › tax-payment` for
 * `/th/admin/eservices/tax-payment`. Top-level tools map to their admin
 * labels; deeper segments (slugs like `tax-payment`, `o1/2569`, `new`) show
 * the raw slug, with the last crumb marking the current page.
 */
export function AdminBreadcrumb({
  dict,
  lang,
  showRoot = true,
}: {
  dict: Dictionary;
  lang: Locale;
  /** Hide the leading Dashboard crumb — used in the narrow mobile top bar. */
  showRoot?: boolean;
}) {
  const pathname = usePathname();
  const t = dict.admin.dashboard;

  const crumbs = useMemo(() => {
    const segments = pathname.split("/").filter(Boolean);
    // [lang, "admin", ...rest]
    if (segments[0] !== lang || segments[1] !== "admin") return [];
    const rest = segments.slice(2);
    const base = `/${lang}/admin`;

    const labelFor = (segment: string): string | undefined => {
      switch (segment) {
        case "pages":
          return t.toolPages;
        case "ita-years":
          return t.toolItaYears;
        case "ita-score-history":
          return t.toolScoreHistory;
        case "eservices":
          return t.toolEServices;
        case "statistics":
          return t.toolEServiceStats;
        case "theme":
          return t.toolTheme;
        case "settings":
          return t.toolSettings;
        case "audit-logs":
          return t.toolAuditLogs;
        default:
          return undefined;
      }
    };

    const items: Array<{ href?: string; label: string }> = [
      { href: base, label: t.title },
    ];
    let path = base;
    for (const segment of rest) {
      path = `${path}/${segment}`;
      items.push({
        href: path,
        label: labelFor(segment) ?? segment,
      });
    }
    // The last crumb is the current page (not a link).
    const last = items[items.length - 1]!;
    items[items.length - 1] = { label: last.label };
    return showRoot ? items : items.slice(1);
  }, [pathname, lang, t, showRoot]);

  if (crumbs.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground"
    >
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <span key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
            {index > 0 && (
              <ChevronRight
                className="size-3.5 shrink-0 text-muted-foreground/60"
                aria-hidden
              />
            )}
            {isLast || !crumb.href ? (
              <span
                aria-current={isLast ? "page" : undefined}
                className="truncate font-medium text-foreground"
              >
                {crumb.label}
              </span>
            ) : (
              <Link
                href={crumb.href}
                className="truncate transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
