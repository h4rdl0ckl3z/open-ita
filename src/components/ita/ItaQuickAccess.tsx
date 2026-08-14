"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Scale,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

import { ITA_GROUP_ORDER } from "@/lib/nav-link";
import { navUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { ItaGroup, ItaIndicator } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/** Group icons echo the ITA sidebar's category icons: building = org
    structure, scale = procurement, users = staffing, shield = integrity. */
const GROUP_ICONS: Record<ItaGroup, LucideIcon> = {
  basic: Building2,
  procurement: Scale,
  hr: Users,
  integrity: ShieldCheck,
};

/**
 * Quick access to the four ITA indicator groups — the portal's primary
 * entry point to the 41 indicators (replacing the site-wide sidebar as the
 * navigator). Each card deep-links to the matching dashboard group tab
 * (`/ita-portal#group-<key>`), which lists every indicator in the group
 * with its status and score.
 */
export function ItaQuickAccess({
  dict,
  lang,
  indicators,
}: {
  dict: Dictionary;
  lang: Locale;
  indicators: ItaIndicator[];
}) {
  const countFor = (group: ItaGroup) =>
    indicators.filter((indicator) => indicator.group === group).length;

  return (
    <section id="quick" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
            {dict.quick.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.quick.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {dict.quick.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ITA_GROUP_ORDER.map((group) => {
            const Icon = GROUP_ICONS[group];
            const meta = dict.ita.groups[group];
            return (
              <Link
                key={group}
                href={`${navUrl("itaPortal", lang)}#group-${group}`}
                onClick={(event) => {
                  // Next Link's same-page hash navigation goes through
                  // history.pushState, which does not fire the dashboard's
                  // `hashchange` listener. Assign the hash directly instead
                  // (this fires hashchange) so the dashboard tab opens and
                  // scrolls into view. Cmd/middle-click still opens the URL
                  // normally, where the hydration path picks up the hash.
                  event.preventDefault();
                  window.location.hash = `group-${group}`;
                }}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold to-primary transition-transform duration-300 group-hover:scale-x-100"
                />
                <span className="mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="font-heading text-lg font-semibold">
                  {meta.label}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {meta.desc}
                </p>
                <span className="mt-5 flex items-center justify-between gap-2 border-t border-border/70 pt-4">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                      {meta.range}
                    </span>
                    <span className="truncate text-xs font-medium text-muted-foreground">
                      {countFor(group)} {dict.itaNav.count}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 text-sm font-medium text-primary",
                      "transition-transform duration-300 group-hover:translate-x-1",
                    )}
                  >
                    <ArrowRight className="size-4" aria-hidden />
                    <span className="sr-only">{meta.label}</span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
