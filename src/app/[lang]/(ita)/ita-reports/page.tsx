import type { Metadata } from "next";
import { Calendar, Download, FileDown, FileText } from "lucide-react";

import { FilterChips } from "@/components/FilterChips";
import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";
import { getArchiveReports } from "@/lib/data-service";
import { navUrl } from "@/lib/nav-url";
import { formatDate } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  const title = dict.itaReports?.title ?? "ITA Reports";
  const description = dict.itaReports?.subtitle ?? "";
  
  return buildMetadata({
    lang,
    path: "/ita-reports",
    title,
    description,
  });
}

export default async function ItaReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string | string[] }>;
}) {
  const [dict, lang, rawReports, params] = await Promise.all([
    getDictionary(),
    getLocale(),
    getArchiveReports(),
    searchParams,
  ]);

  const rawYear = Array.isArray(params.year) ? params.year[0] : params.year;
  const years = [...new Set(rawReports.map((r) => r.fiscalYear.toString()))].sort((a, b) => Number(b) - Number(a));
  const activeYear = rawYear && years.includes(rawYear) ? rawYear : "all";

  const reports = rawReports
    .filter((r) => activeYear === "all" || r.fiscalYear.toString() === activeYear)
    .sort((a, b) => b.fiscalYear - a.fiscalYear);

  const t = dict.itaReports || {
    eyebrow: "ITA Reports",
    title: "ITA Assessment Reports",
    subtitle: "Annual Integrity and Transparency Assessment (ITA) reports.",
    score: "Score",
    download: "Download",
    published: "Published on",
    empty: "No reports available",
    all: "All years",
    filterLabel: "Filter by year",
    count: "reports"
  };

  const chips = [
    {
      label: t.all,
      href: navUrl("itaReports", lang),
      count: rawReports.length,
      active: activeYear === "all",
    },
    ...years.map((year) => ({
      label: year,
      href: `${navUrl("itaReports", lang)}?year=${year}`,
      count: rawReports.filter((r) => r.fiscalYear.toString() === year).length,
      active: activeYear === year,
    })),
  ];

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: t.eyebrow },
        ]}
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-end">
            {/* <FilterChips items={chips} ariaLabel={t.filterLabel} /> */}
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <FileText className="size-3.5" aria-hidden />
              {reports.length} {t.count}
            </p>
          </div>

          {reports.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {reports.map((report) => (
                <article
                  key={report.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {report.fiscalYear}
                    </span>
                    <span className="text-sm font-semibold text-gold-foreground dark:text-gold">
                      {t.score}: {report.score.toFixed(2)}
                    </span>
                  </div>

                  <h2 className="font-heading text-lg leading-snug font-bold text-foreground">
                    <a
                      href={report.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      {report.title[lang]}
                    </a>
                  </h2>

                  <div className="mt-auto flex flex-col gap-3 border-t border-border/70 pt-4">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="size-3.5 shrink-0" aria-hidden />
                      <span className="sr-only">{t.published}</span>
                      <span>{formatDate(report.publishDate, lang)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <FileDown className="size-3.5 shrink-0" aria-hidden />
                        <span>{report.fileSize}</span>
                      </p>
                      <a
                        href={report.fileUrl}
                        download
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <Download className="size-3.5" aria-hidden />
                        {t.download}
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
              <FileText
                className="mx-auto size-8 text-muted-foreground/50"
                aria-hidden
              />
              <p className="mt-3 font-medium text-foreground">
                {t.empty}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}