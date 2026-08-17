import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Images, Newspaper, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { DateFilter } from "@/components/DateFilter";
import { FilterChips } from "@/components/FilterChips";
import { NewsCover } from "@/components/news/NewsCover";
import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale, type Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import { getNews } from "@/lib/data-service";
import { navUrl, newsItemUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { getLocalizedMedia } from "@/lib/news-media";
import { matchesQuery } from "@/lib/search";
import type { NewsItem } from "@/types/open-ita";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/news",
    title: dict.news.title,
    description: dict.news.subtitle,
  });
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string | string[];
    q?: string | string[];
    year?: string | string[];
    month?: string | string[];
    day?: string | string[];
  }>;
}) {
  const [dict, lang, news] = await Promise.all([
    getDictionary(),
    getLocale(),
    getNews(),
  ]);
  const params = await searchParams;
  const raw = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = rawQuery?.trim() ?? "";

  // Date filter params — validated against the dataset so a hand-edited URL
  // can't produce a confusing empty state. Month/day are 1-based integers;
  // the year is the ISO year (displayed as Buddhist Era for Thai).
  const rawYear = Array.isArray(params.year) ? params.year[0] : params.year;
  const rawMonth = Array.isArray(params.month) ? params.month[0] : params.month;
  const rawDay = Array.isArray(params.day) ? params.day[0] : params.day;
  const isoYears = [...new Set(news.map((item) => item.publishDate.slice(0, 4)))];
  const year =
    rawYear && isoYears.includes(rawYear) ? rawYear : undefined;
  const month =
    rawMonth && /^(?:[1-9]|1[0-2])$/.test(rawMonth) ? rawMonth : undefined;
  const day =
    rawDay && /^(?:[1-9]|[12]\d|3[01])$/.test(rawDay) ? rawDay : undefined;

  // searchParams values are already URL-decoded by Next.js.
  const categories = [
    ...new Set(news.map((item) => getLocalizedText(item.category, lang))),
  ].sort();
  const active = raw && categories.includes(raw) ? raw : "all";

  const sorted = [...news]
    // When a search query is active the category chips are hidden, so a
    // leftover ?category= must not silently narrow the results.
    .filter(
      (item) =>
        query || active === "all" || getLocalizedText(item.category, lang) === active,
    )
    .filter((item) =>
      matchesQuery(
        [item.title.th, item.title.en, item.category.th, item.category.en],
        query,
      ),
    )
    .filter((item) => {
      const [y, m, d] = item.publishDate.split("-").map(Number);
      if (year && y !== Number(year)) return false;
      if (month && m !== Number(month)) return false;
      if (day && d !== Number(day)) return false;
      return true;
    })
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate));

  // Chips are only rendered in browse mode — skip the count work while searching.
  const chips = query
    ? []
    : [
        {
          label: dict.newsPage.all,
          href: navUrl("news", lang),
          count: news.length,
          active: active === "all",
        },
        ...categories.map((category) => ({
          label: category,
          href: `${navUrl("news", lang)}?category=${encodeURIComponent(category)}`,
          count: news.filter(
            (item) => getLocalizedText(item.category, lang) === category,
          ).length,
          active: active === category,
        })),
      ];

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.nav.news },
        ]}
        eyebrow={dict.news.eyebrow}
        title={dict.news.title}
        subtitle={dict.news.subtitle}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          {query ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3">
              <p className="text-sm font-semibold text-foreground">
                {dict.newsPage.searchResultsFor}{" "}
                <span className="text-primary">“{query}”</span>
              </p>
              <Link
                href={navUrl("news", lang)}
                className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden />
                {dict.newsPage.clearSearch}
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <FilterChips
                items={chips}
                ariaLabel={dict.newsPage.filterLabel}
              />
              <div className="flex flex-wrap items-center gap-3">
                <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
                  <Newspaper className="size-3.5" aria-hidden />
                  {sorted.length} {dict.newsPage.result}
                </p>
                <Link
                  href={navUrl("gallery", lang)}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <Images className="size-3.5 text-gold-foreground dark:text-gold" aria-hidden />
                  {dict.news.gallery}
                </Link>
              </div>
            </div>
          )}

          {query && (
            <p className="mt-4 text-sm font-medium text-muted-foreground">
              {sorted.length} {dict.newsPage.result}
            </p>
          )}

          {/* Date filter — collapsible so it never competes with the category
              chips row above; auto-opens when a date is active and keeps
              ?category= / ?q= via hidden inputs. */}
          <DateFilter
            dict={dict}
            lang={lang}
            baseHref={navUrl("news", lang)}
            dates={news.map((item) => item.publishDate)}
            year={year}
            month={month}
            day={day}
            collapsible
            preserve={
              active !== "all"
                ? { category: active, ...(query ? { q: query } : {}) }
                : query
                  ? { q: query }
                  : undefined
            }
            className="mt-6"
          />

          {sorted.length > 0 ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {sorted.map((item) => (
                <NewsCard key={item.id} item={item} dict={dict} lang={lang} />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <span className="inline-flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <Newspaper className="size-6" aria-hidden />
              </span>
              <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
                {query ? dict.newsPage.searchEmpty : dict.newsPage.empty}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {query
                  ? dict.newsPage.searchEmptyHint
                  : dict.newsPage.emptyHint}
              </p>
              <Link
                href={query ? navUrl("news", lang) : navUrl("home", lang)}
                className="mt-6 text-sm font-medium text-primary hover:underline"
              >
                {query ? dict.newsPage.clearSearch : dict.newsPage.back}
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function NewsCard({
  item,
  dict,
  lang,
}: {
  item: NewsItem;
  dict: Dictionary;
  lang: Locale;
}) {
  return (
    <Link
      href={newsItemUrl(lang, item.id)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
    >
      {/* Always-rendered 3:2 cover — real photo or branded placeholder, so
          cards without media keep the same height as covered ones. */}
      <NewsCover
        src={getLocalizedMedia(item.media, lang).coverImage}
        alt={getLocalizedText(item.title, lang)}
        icon={Newspaper}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-border bg-muted/40 px-5 py-3.5">
        <Badge variant="secondary">{getLocalizedText(item.category, lang)}</Badge>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <CalendarDays className="size-3.5" aria-hidden />
          {formatDate(item.publishDate, lang)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <h2 className="font-heading text-base leading-snug font-semibold text-foreground transition-colors group-hover:text-primary">
          {getLocalizedText(item.title, lang)}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">
          {getLocalizedText(item.excerpt, lang)}
        </p>
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-medium text-primary">
          {dict.news.readMore}
          <ArrowRight
            className="size-4 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden
          />
        </span>
      </div>
    </Link>
  );
}
