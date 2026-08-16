import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDictionary, getLocale } from "@/i18n/request";
import { getLocalizedText } from "@/lib/i18n-utils";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import { getItaYearsForAdmin } from "@/lib/data-service";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/ita-years",
    title: dict.admin.itaYearEditor.title,
    description: dict.admin.itaYearEditor.subtitle,
  });
}

/**
 * Admin listing for ITA year disclosures (refactorCode/schema.md §3). Shows
 * every indicator code (O1–O41) with its fiscal-year records and attachment
 * counts; each year links to the per-record editor, and a "+ add fiscal
 * year" entry opens the editor in create mode. Guarded by the admin layout
 * (src/app/[lang]/(admin)/admin/layout.tsx) — admin session required.
 */
export default async function ItaYearsAdminPage() {
  const [dict, lang, groups] = await Promise.all([
    getDictionary(),
    getLocale(),
    getItaYearsForAdmin(),
  ]);
  const t = dict.admin.itaYearEditor;

  const totalYears = groups.reduce((sum, group) => sum + group.years.length, 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <p className="shrink-0 text-sm text-muted-foreground">
          {groups.length} {t.codeLabel} · {totalYears} {t.yearLabel}
        </p>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      <h2 className="mt-10 font-heading text-xl font-bold text-foreground">
        {t.listTitle}
      </h2>
      {groups.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">{t.listEmpty}</p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {groups.map((group) => (
            <div
              key={group.itaCode}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              {/* Indicator header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <Badge
                    variant="outline"
                    className="shrink-0 rounded-md font-mono text-[11px]"
                  >
                    ITA {group.itaCode}
                  </Badge>
                  <span className="min-w-0 truncate text-sm font-semibold text-foreground">
                    {getLocalizedText(group.topicTitle, lang)}
                  </span>
                </div>
                <Button asChild variant="outline" size="xs">
                  <Link
                    href={`/${lang}/admin/ita-years/${group.itaCode}/new`}
                  >
                    <Plus aria-hidden />
                    {t.newYear}
                  </Link>
                </Button>
              </div>

              {/* Year rows */}
              {group.years.length === 0 ? (
                <p className="px-5 py-4 text-sm text-muted-foreground">
                  {t.emptyYears}
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {group.years.map((year) => (
                    <Link
                      key={year.id}
                      href={`/${lang}/admin/ita-years/${group.itaCode}/${year.year}`}
                      className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                    >
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <CalendarDays className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-foreground transition-colors group-hover:text-primary">
                          {t.yearBadge} {year.year} —{" "}
                          {getLocalizedText(year.title, lang)}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <FileText className="size-3" aria-hidden />
                            {year.documentCount} {t.documents}
                          </span>
                          <span>
                            {t.updatedAt}:{" "}
                            {formatDate(
                              year.updatedAt.toISOString().slice(0, 10),
                              lang,
                            )}
                          </span>
                        </span>
                      </span>
                      <ArrowRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary"
                        aria-hidden
                      />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
