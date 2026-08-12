import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarRange, Images, X } from "lucide-react";

import { AlbumCard } from "@/components/news/AlbumCard";
import { FilterChips } from "@/components/FilterChips";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale } from "@/i18n/request";
import { getGalleryAlbums } from "@/lib/data-service";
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
  const rawYear = Array.isArray(params.year) ? params.year[0] : params.year;

  // Year is validated against the dataset so a hand-edited URL can't produce
  // a confusing empty state; the URL keeps the ISO year (displayed in the
  // Buddhist Era for Thai, matching the rest of the site).
  const isoYears = [
    ...new Set(albums.map((album) => album.publishDate.slice(0, 4))),
  ].sort((a, b) => b.localeCompare(a));
  const year = rawYear && isoYears.includes(rawYear) ? rawYear : undefined;
  const categories = [
    ...new Set(albums.map((album) => album.category[lang])),
  ].sort();
  const active = rawCategory && categories.includes(rawCategory) ? rawCategory : "all";

  const filtered = albums
    .filter((album) => !year || album.publishDate.slice(0, 4) === year)
    .filter((album) => active === "all" || album.category[lang] === active);

  // Plain-link chips (shareable states) — each category link preserves an
  // active year, like the news list keeps ?q= across its chips.
  const base = navUrl("gallery", lang);
  const chips = [
    {
      label: dict.newsPage.all,
      href: year ? `${base}?year=${year}` : base,
      count: albums.length,
      active: active === "all",
    },
    ...categories.map((category) => ({
      label: category,
      href: `${base}?category=${encodeURIComponent(category)}${
        year ? `&year=${year}` : ""
      }`,
      count: albums.filter((album) => album.category[lang] === category).length,
      active: active === category,
    })),
  ];

  // Clear link for the year form — drops the year but keeps ?category=.
  const clearYearHref =
    active !== "all" ? `${base}?category=${encodeURIComponent(active)}` : base;

  const displayYear = (isoYear: string) =>
    lang === "th" ? String(Number(isoYear) + 543) : isoYear;
  const hasFilter = Boolean(year || active !== "all");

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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <Images className="size-3.5" aria-hidden />
              {filtered.length} {dict.gallery.count}
            </p>
            <Link
              href={navUrl("news", lang)}
              className="inline-flex w-fit items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {dict.gallery.backToNews}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          {/* Category chips — URL-driven (?category=), shareable like /news */}
          <div className="mt-6">
            <FilterChips items={chips} ariaLabel={dict.gallery.filterLabel} />
          </div>

          {/* Year filter — plain GET form (?year=) preserving ?category=,
              following the DateFilter pattern (year-only for albums). */}
          <form
            action={base}
            method="get"
            className="mt-4 flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card/70 px-4 py-3 shadow-sm"
          >
            {active !== "all" && (
              <input type="hidden" name="category" value={active} />
            )}
            <label htmlFor="gallery-year" className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground">
                {dict.gallery.yearLabel}
              </span>
              <select
                id="gallery-year"
                name="year"
                defaultValue={year ?? ""}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-28"
              >
                <option value="">{dict.dateFilter.allYears}</option>
                {isoYears.map((isoYear) => (
                  <option key={isoYear} value={isoYear}>
                    {displayYear(isoYear)}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" size="sm" className="min-h-10 gap-1.5 px-4">
              <CalendarRange className="size-3.5" aria-hidden />
              {dict.dateFilter.apply}
            </Button>
            {year && (
              <Link
                href={clearYearHref}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <X className="size-3.5" aria-hidden />
                {dict.dateFilter.clear}
              </Link>
            )}
          </form>

          {filtered.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((album) => (
                <AlbumCard key={album.id} album={album} dict={dict} lang={lang} />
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
                {hasFilter ? dict.gallery.filterEmptyHint : dict.gallery.emptyHint}
              </p>
              <Link
                href={hasFilter ? base : navUrl("news", lang)}
                className="mt-6 text-sm font-medium text-primary hover:underline"
              >
                {hasFilter ? dict.gallery.clearFilters : dict.gallery.backToNews}
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
