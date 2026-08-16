import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { navUrl, newsItemUrl } from "@/lib/nav-url";
import type { NewsItem } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export function ItaNews({
  dict,
  lang,
  news,
}: {
  dict: Dictionary;
  lang: Locale;
  news: NewsItem[];
}) {
  const items = news.slice(0, 3);

  return (
    <section id="news" className="scroll-mt-28 border-y border-border/70 bg-muted/50">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
              {dict.news.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.news.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.news.subtitle}
            </p>
          </div>
          <Button asChild variant="ghost" className="w-fit shrink-0 text-primary">
            <Link href={navUrl("news", lang)}>
              {dict.news.viewAll}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.id}
              href={newsItemUrl(lang, item.id)}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-border bg-muted/40 px-5 py-3.5">
                <Badge variant="secondary">{getLocalizedText(item.category, lang)}</Badge>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <CalendarDays className="size-3.5" aria-hidden />
                  {formatDate(item.publishDate, lang)}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2.5 p-5">
                <h3 className="font-heading text-base leading-snug font-semibold text-foreground transition-colors group-hover:text-primary">
                  {getLocalizedText(item.title, lang)}
                </h3>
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
          ))}
        </div>
      </div>
    </section>
  );
}
