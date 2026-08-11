import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  Download,
  FileDown,
  FileSearch,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ItaFilterChips, type ItaFilter } from "@/components/ItaFilterChips";
import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale, type Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import { categoryLabel, isItaCategory, itaCodeSlug } from "@/lib/categories";
import { buildMetadata } from "@/lib/seo";
import {
  getArchiveReports,
  getCategoryCounts,
  getDocuments,
} from "@/lib/data-service";
import { formatDate } from "@/lib/format";
import { matchesQuery } from "@/lib/search";
import type { ArchiveReport, ItaDocument } from "@/types/open-ita";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/ita",
    title: dict.itaPage.title,
    description: dict.itaPage.subtitle,
  });
}

export default async function ItaPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[]; q?: string | string[] }>;
}) {
  const [dict, lang, documents, counts, archive] = await Promise.all([
    getDictionary(),
    getLocale(),
    getDocuments(),
    getCategoryCounts(),
    getArchiveReports(),
  ]);
  const params = await searchParams;
  const rawCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const active: ItaFilter =
    rawCategory && isItaCategory(rawCategory) ? rawCategory : "all";
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = rawQuery?.trim() ?? "";

  const sorted = [...documents]
    // When a search query is active the category chips are hidden, so a
    // leftover ?category= must not silently narrow the results.
    .filter((doc) => query || active === "all" || doc.category === active)
    .filter((doc) =>
      matchesQuery(
        [doc.title.th, doc.title.en, doc.itaCode, categoryLabel(dict, doc.category)],
        query,
      ),
    )
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate));

  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  return (
    <>
      <DemoBanner dict={dict} />
      <Header dict={dict} lang={lang} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[
            { label: dict.nav.home, href: `/${lang}#top` },
            { label: dict.nav.ita },
          ]}
          eyebrow={dict.itaPage.eyebrow}
          title={dict.itaPage.title}
          subtitle={dict.itaPage.subtitle}
        />

        <section className="bg-background">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
            {query ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3">
                <p className="text-sm font-semibold text-foreground">
                  {dict.itaPage.searchResultsFor}{" "}
                  <span className="text-primary">“{query}”</span>
                </p>
                <Link
                  href={`/${lang}/ita`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden />
                  {dict.itaPage.clearSearch}
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <ItaFilterChips dict={dict} lang={lang} active={active} counts={counts} />
                <p className="shrink-0 text-sm font-medium text-muted-foreground">
                  {nf.format(sorted.length)} {dict.itaPage.result}
                </p>
              </div>
            )}

            {query && (
              <p className="mt-4 text-sm font-medium text-muted-foreground">
                {nf.format(sorted.length)} {dict.itaPage.result}
              </p>
            )}

            {sorted.length > 0 ? (
              <div className="mt-6 flex flex-col gap-3">
                {sorted.map((doc) => (
                  <DocumentRow key={doc.id} doc={doc} dict={dict} lang={lang} />
                ))}
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <FileSearch className="size-6" aria-hidden />
                </span>
                <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
                  {query ? dict.itaPage.searchEmpty : dict.itaPage.empty}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {query ? dict.itaPage.searchEmptyHint : dict.itaPage.emptyHint}
                </p>
                <Link
                  href={query ? `/${lang}/ita` : `/${lang}#top`}
                  className="mt-6 text-sm font-medium text-primary hover:underline"
                >
                  {query ? dict.itaPage.clearSearch : dict.itaPage.back}
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ITA archive by fiscal year */}
        {archive.length > 0 && (
          <section className="border-t border-border bg-muted/40">
            <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">
                  {dict.itaPage.archive.eyebrow}
                </p>
                <h2 className="mt-2 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                  {dict.itaPage.archive.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {dict.itaPage.archive.subtitle}
                </p>
              </div>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {archive.map((report) => (
                  <ArchiveRow
                    key={report.id}
                    report={report}
                    dict={dict}
                    lang={lang}
                  />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer dict={dict} lang={lang} />
    </>
  );
}

function ArchiveRow({
  report,
  dict,
  lang,
}: {
  report: ArchiveReport;
  dict: Dictionary;
  lang: Locale;
}) {
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div
          aria-hidden
          className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-navy"
        >
          <span className="text-[10px] font-bold tracking-wider text-gold uppercase">
            ITA
          </span>
          <span className="font-heading text-base leading-none font-bold text-white">
            {report.fiscalYear}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium text-foreground">
            {report.title[lang]}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Award className="size-3 text-gold" aria-hidden />
              {dict.itaPage.archive.score}: {nf.format(report.score)}
            </span>
            <span className="inline-flex items-center gap-1">
              <FileDown className="size-3" aria-hidden />
              {report.fileSize}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3" aria-hidden />
              {formatDate(report.publishDate, lang)}
            </span>
          </div>
        </div>
      </div>
      <Button
        asChild
        variant="outline"
        size="sm"
        className="w-full sm:w-auto sm:shrink-0"
      >
        <a href={report.fileUrl} download>
          <Download data-icon="inline-start" aria-hidden />
          {dict.itaPage.archive.download}
        </a>
      </Button>
    </div>
  );
}

function DocumentRow({
  doc,
  dict,
  lang,
}: {
  doc: ItaDocument;
  dict: Dictionary;
  lang: Locale;
}) {
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  return (
    <Link
      href={`/${lang}/ita/${itaCodeSlug(doc.itaCode)}`}
      className="group flex items-center gap-4 rounded-xl border border-border bg-card p-5 shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
    >
      <Badge
        variant="outline"
        className="shrink-0 rounded-md font-mono text-[11px]"
      >
        ITA {doc.itaCode}
      </Badge>
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-medium text-foreground transition-colors group-hover:text-primary">
          {doc.title[lang]}
        </h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="font-medium text-primary/80">
            {categoryLabel(dict, doc.category)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="size-3" aria-hidden />
            {formatDate(doc.publishDate, lang)}
          </span>
          <span className="inline-flex items-center gap-1">
            <FileDown className="size-3" aria-hidden />
            {doc.fileSize}
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="size-3" aria-hidden />
            {nf.format(doc.downloadCount)}
          </span>
        </div>
      </div>
      <ArrowRight
        className="size-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
        aria-hidden
      />
    </Link>
  );
}
