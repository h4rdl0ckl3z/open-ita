import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Images } from "lucide-react";

import { AlbumCard } from "@/components/news/AlbumCard";
import { DateFilter } from "@/components/DateFilter";
import { FilterChips } from "@/components/FilterChips";
import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale } from "@/i18n/request";
import { getGalleryAlbums } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { navUrl } from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/gallery",
    title: dict.gallery.title,
    description: dict.gallery.subtitle,
  });
}

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string | string[];
    year?: string | string[];
    month?: string | string[];
    day?: string | string[];
  }>;
}) {
  const [dict, lang, albums] = await Promise.all([
    getDictionary(),
    getLocale(),
    getGalleryAlbums(),
  ]);
  const params = await searchParams;
  const rawCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category;

  // Date filter params — validated against the dataset so a hand-edited URL
  // can't produce a confusing empty state. Month/day are 1-based integers;
  // the year is the ISO year (displayed in the Buddhist Era for Thai).
  const rawYear = Array.isArray(params.year) ? params.year[0] : params.year;
  const rawMonth = Array.isArray(params.month) ? params.month[0] : params.month;
  const rawDay = Array.isArray(params.day) ? params.day[0] : params.day;
  const isoYears = [
    ...new Set(albums.map((album) => album.publishDate.slice(0, 4))),
  ];
  const year = rawYear && isoYears.includes(rawYear) ? rawYear : undefined;
  const month =
    rawMonth && /^(?:[1-9]|1[0-2])$/.test(rawMonth) ? rawMonth : undefined;
  const day =
    rawDay && /^(?:[1-9]|[12]\d|3[01])$/.test(rawDay) ? rawDay : undefined;

  const categories = [
    ...new Set(albums.map((album) => getLocalizedText(album.category, lang))),
  ].sort();
  const active =
    rawCategory && categories.includes(rawCategory) ? rawCategory : "all";

  const filtered = albums
    .filter((album) => {
      const [y, m, d] = album.publishDate.split("-").map(Number);
      if (year && y !== Number(year)) return false;
      if (month && m !== Number(month)) return false;
      if (day && d !== Number(day)) return false;
      return true;
    })
    .filter(
      (album) => active === "all" || getLocalizedText(album.category, lang) === active,
    );

  // Plain-link chips (shareable states) — each category link preserves an
  // active ?category=, like the news/e-GP list chips (the DateFilter below
  // keeps the category across its own submissions).
  const base = navUrl("gallery", lang);
  const chips = [
    {
      label: dict.newsPage.all,
      href: base,
      count: albums.length,
      active: active === "all",
    },
    ...categories.map((category) => ({
      label: category,
      href: `${base}?category=${encodeURIComponent(category)}`,
      count: albums.filter(
        (album) => getLocalizedText(album.category, lang) === category,
      ).length,
      active: active === category,
    })),
  ];

  const hasFilter = Boolean(year || month || day || active !== "all");

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.gallery.title },
        ]}
        eyebrow={dict.gallery.eyebrow}
        title={dict.gallery.title}
        subtitle={dict.gallery.subtitle}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="flex justify-end">
            <Link
              href={navUrl("news", lang)}
              className="inline-flex w-fit items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {dict.gallery.backToNews}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          {/* Category chips — URL-driven (?category=), shareable like /news */}
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <FilterChips items={chips} ariaLabel={dict.gallery.filterLabel} />
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <Images className="size-3.5" aria-hidden />
              {filtered.length} {dict.gallery.count}
            </p>
          </div>

          {/* Date filter — collapsible so it never competes with the category
              chips row above; auto-opens when a date is active and keeps
              ?category= via hidden inputs. */}
          <DateFilter
            dict={dict}
            lang={lang}
            baseHref={base}
            dates={albums.map((album) => album.publishDate)}
            year={year}
            month={month}
            day={day}
            collapsible
            preserve={active !== "all" ? { category: active } : undefined}
            className="mt-6"
          />

          {filtered.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((album) => (
                <AlbumCard
                  key={album.id}
                  album={album}
                  dict={dict}
                  lang={lang}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <span className="inline-flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <Images className="size-6" aria-hidden />
              </span>
              <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
                {hasFilter ? dict.gallery.filterEmpty : dict.gallery.empty}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {hasFilter
                  ? dict.gallery.filterEmptyHint
                  : dict.gallery.emptyHint}
              </p>
              <Link
                href={hasFilter ? base : navUrl("news", lang)}
                className="mt-6 text-sm font-medium text-primary hover:underline"
              >
                {hasFilter
                  ? dict.gallery.clearFilters
                  : dict.gallery.backToNews}
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
