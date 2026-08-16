import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  Download,
  FileDown,
  Landmark,
  Scale,
  Wallet,
  X,
} from "lucide-react";

import { DateFilter } from "@/components/DateFilter";
import { FilterChips } from "@/components/FilterChips";
import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale, type Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import { buildMetadata } from "@/lib/seo";
import { getProcurementNotices } from "@/lib/data-service";
import { egpNoticeUrl, navUrl } from "@/lib/nav-url";
import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { matchesQuery } from "@/lib/search";
import type { ProcurementNotice } from "@/types/open-ita";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/e-gp",
    title: dict.egp.title,
    description: dict.egp.subtitle,
  });
}

/**
 * e-GP procurement announcements hub (Gov Web 3.0 Main Content): every notice
 * published by the organisation under the e-GP system, newest first, each
 * linking to its detail page. Reached from the homepage “view all” link.
 */
export default async function EGPPage({
  searchParams,
}: {
  searchParams: Promise<{
    method?: string | string[];
    q?: string | string[];
    year?: string | string[];
    month?: string | string[];
    day?: string | string[];
  }>;
}) {
  const [dict, lang, notices, params] = await Promise.all([
    getDictionary(),
    getLocale(),
    getProcurementNotices(),
    searchParams,
  ]);
  const rawMethod = Array.isArray(params.method) ? params.method[0] : params.method;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = rawQuery?.trim() ?? "";

  // Date filter params — validated against the dataset so a hand-edited URL
  // can't produce a confusing empty state. Month/day are 1-based integers;
  // the year is the ISO year (displayed as Buddhist Era for Thai).
  const rawYear = Array.isArray(params.year) ? params.year[0] : params.year;
  const rawMonth = Array.isArray(params.month) ? params.month[0] : params.month;
  const rawDay = Array.isArray(params.day) ? params.day[0] : params.day;
  const isoYears = [
    ...new Set(notices.map((notice) => notice.publishDate.slice(0, 4))),
  ];
  const year = rawYear && isoYears.includes(rawYear) ? rawYear : undefined;
  const month =
    rawMonth && /^(?:[1-9]|1[0-2])$/.test(rawMonth) ? rawMonth : undefined;
  const day =
    rawDay && /^(?:[1-9]|[12]\d|3[01])$/.test(rawDay) ? rawDay : undefined;

  const methods = [
    ...new Set(notices.map((notice) => getLocalizedText(notice.method, lang))),
  ].sort();
  const activeMethod = rawMethod && methods.includes(rawMethod) ? rawMethod : "all";
  const filteredNotices = [...notices]
    // Match News behavior: while searching, ignore a leftover filter so every
    // URL query returns the full set of relevant announcements.
    .filter(
      (notice) =>
        query ||
        activeMethod === "all" ||
        getLocalizedText(notice.method, lang) === activeMethod,
    )
    .filter((notice) =>
      matchesQuery(
        [
          notice.title.th,
          notice.title.en,
          notice.description.th,
          notice.description.en,
          notice.refNo.th,
          notice.refNo.en,
          notice.method.th,
          notice.method.en,
          notice.department.th,
          notice.department.en,
          notice.budget.th,
          notice.budget.en,
        ],
        query,
      ),
    )
    .filter((notice) => {
      const [y, m, d] = notice.publishDate.split("-").map(Number);
      if (year && y !== Number(year)) return false;
      if (month && m !== Number(month)) return false;
      if (day && d !== Number(day)) return false;
      return true;
    })
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate));

  const chips = query
    ? []
    : [
        {
          label: dict.egp.all,
          href: navUrl("egp", lang),
          count: notices.length,
          active: activeMethod === "all",
        },
        ...methods.map((method) => ({
          label: method,
          href: `${navUrl("egp", lang)}?method=${encodeURIComponent(method)}`,
          count: notices.filter(
            (notice) => getLocalizedText(notice.method, lang) === method,
          ).length,
          active: activeMethod === method,
        })),
      ];

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.egp.title },
        ]}
        eyebrow={dict.egp.eyebrow}
        title={dict.egp.title}
        subtitle={dict.egp.subtitle}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          {/* What is e-GP — the system serves government agencies and the
              business sector (B2G) for requisitions, announcements, awards
              and contracts. */}
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 to-gold/10 p-6 sm:flex-row sm:items-start sm:gap-5 sm:p-7">
            <span
              aria-hidden
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
            >
              <Scale className="size-5" />
            </span>
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold-foreground dark:text-gold">
                {dict.egp.about.badge}
              </p>
              <h2 className="mt-3 font-heading text-lg font-bold text-foreground sm:text-xl">
                {dict.egp.about.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {dict.egp.about.desc}
              </p>
            </div>
          </div>

          {query ? (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3">
              <p className="text-sm font-semibold text-foreground">
                {dict.egp.searchResultsFor}{" "}
                <span className="text-primary">“{query}”</span>
              </p>
              <Link
                href={navUrl("egp", lang)}
                className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden />
                {dict.egp.clearSearch}
              </Link>
            </div>
          ) : (
            <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <FilterChips items={chips} ariaLabel={dict.egp.filterLabel} />
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
                <Scale className="size-3.5" aria-hidden />
                {filteredNotices.length} {dict.egp.count}
              </p>
            </div>
          )}

          {query && (
            <p className="mt-4 text-sm font-medium text-muted-foreground">
              {filteredNotices.length} {dict.egp.count}
            </p>
          )}

          {/* Date filter — collapsible so it never competes with the method
              chips row above; auto-opens when a date is active and keeps
              ?method= / ?q= via hidden inputs. */}
          <DateFilter
            dict={dict}
            lang={lang}
            baseHref={navUrl("egp", lang)}
            dates={notices.map((notice) => notice.publishDate)}
            year={year}
            month={month}
            day={day}
            collapsible
            preserve={
              activeMethod !== "all"
                ? { method: activeMethod, ...(query ? { q: query } : {}) }
                : query
                  ? { q: query }
                  : undefined
            }
            className="mt-6"
          />

          {filteredNotices.length > 0 ? (
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {filteredNotices.map((notice) => (
                <NoticeCard
                  key={notice.id}
                  notice={notice}
                  dict={dict}
                  lang={lang}
                />
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
              <Scale
                className="mx-auto size-8 text-muted-foreground/50"
                aria-hidden
              />
              <p className="mt-3 font-medium text-foreground">
                {query ? dict.egp.searchEmpty : dict.egp.empty}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {query ? dict.egp.searchEmptyHint : dict.egp.emptyHint}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function NoticeCard({
  notice,
  dict,
  lang,
}: {
  notice: ProcurementNotice;
  dict: Dictionary;
  lang: Locale;
}) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-muted-foreground">
          {getLocalizedText(notice.refNo, lang)}
        </p>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary">
          {getLocalizedText(notice.method, lang)}
        </span>
      </div>

      <h2 className="font-heading text-lg leading-snug font-bold text-foreground">
        <Link
          href={egpNoticeUrl(lang, notice.id)}
          className="rounded-lg transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {getLocalizedText(notice.title, lang)}
        </Link>
      </h2>

      <dl className="grid gap-x-6 gap-y-2 text-sm text-muted-foreground sm:grid-cols-2">
        <div className="flex items-center gap-1.5">
          <Calendar className="size-3.5 shrink-0" aria-hidden />
          <dt className="sr-only">{dict.egp.published}</dt>
          <dd>{formatDate(notice.publishDate, lang)}</dd>
        </div>
        <div className="flex items-center gap-1.5 font-medium text-gold-foreground dark:text-gold">
          <Clock className="size-3.5 shrink-0" aria-hidden />
          <dt className="sr-only">{dict.egp.deadline}</dt>
          <dd>
            {notice.deadline
              ? `${dict.egp.deadline}: ${formatDate(notice.deadline, lang)}`
              : dict.egp.noDeadline}
          </dd>
        </div>
        <div className="flex items-center gap-1.5">
          <Wallet className="size-3.5 shrink-0" aria-hidden />
          <dt className="sr-only">{dict.egp.budget}</dt>
          <dd>{getLocalizedText(notice.budget, lang)}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <Landmark className="size-3.5 shrink-0" aria-hidden />
          <dt className="sr-only">{dict.egp.department}</dt>
          <dd>{getLocalizedText(notice.department, lang)}</dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <FileDown className="size-3.5 shrink-0" aria-hidden />
          <span>{notice.fileSize}</span>
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <a
            href={notice.fileUrl}
            download
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Download className="size-3.5" aria-hidden />
            {dict.egp.download}
          </a>
          <Link
            href={egpNoticeUrl(lang, notice.id)}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {dict.egp.viewDetail}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
