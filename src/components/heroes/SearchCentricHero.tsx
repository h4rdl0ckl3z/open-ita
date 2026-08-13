import Link from "next/link";
import { Suspense } from "react";
import { TrendingUp } from "lucide-react";

import { SearchBox } from "@/components/SearchBox";
import { navUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/** Search targets for the trending keyword chips (dictionary values are untyped strings). */
const TRENDING_TARGETS = ["ita", "news", "egp"] as const;
type TrendingTarget = (typeof TRENDING_TARGETS)[number];

function isTrendingTarget(value: string): value is TrendingTarget {
  return (TRENDING_TARGETS as readonly string[]).includes(value);
}

/**
 * Hero preset B — "Citizen Portal / Corporate Search" (THEME_ENGINE.md §8).
 * A centred navy hero with a large site search bar and trending keyword
 * chips. Reuses the header `SearchBox` (client) inside a `<Suspense>`
 * boundary so the static homepage stays prerendered — the same rule the
 * Header follows.
 */
export function SearchCentricHero({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const hero = dict.heroPresets.search;

  return (
    <section
      id="top"
      aria-label={hero.label}
      className="relative overflow-hidden bg-navy text-white"
    >
      {/* Background — navy gradient + dot pattern, same visual language as the
          gov-slider hero so tokens re-tint all presets uniformly. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy to-primary/60" />
        <div className="absolute -top-24 right-0 size-96 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.08)_1px,transparent_0)] bg-[size:32px_32px]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:py-28">
        <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">
          {hero.eyebrow}
        </p>
        <h1 className="mx-auto mt-4 max-w-3xl font-heading text-3xl leading-[1.15] font-bold tracking-tight sm:text-4xl lg:text-5xl">
          {hero.title}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/75">
          {hero.subtitle}
        </p>

        {/* Large search bar — must stay under a Suspense boundary (SearchBox
            reads the URL via useSearchParams). The fallback reserves the same
            space so the hero layout doesn't jump on hydration. */}
        <div className="mx-auto mt-9 max-w-2xl">
          <Suspense
            fallback={
              <div
                aria-hidden
                className="h-14 w-full rounded-full border border-white/15 bg-white/10"
              />
            }
          >
            <SearchBox dict={dict} className="h-14 w-full text-base" />
          </Suspense>
        </div>

        {/* Trending keywords — each chip is a plain link into the site search. */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70">
            <TrendingUp className="size-3.5 text-gold" aria-hidden />
            {hero.trendingLabel}
          </span>
          {hero.trending.map((item) => {
            if (!isTrendingTarget(item.target)) return null;
            return (
              <Link
                key={item.label}
                href={`${navUrl(item.target, lang)}?q=${encodeURIComponent(item.query)}`}
                className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
