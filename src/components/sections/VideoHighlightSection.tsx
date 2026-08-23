import Link from "next/link";
import { ArrowRight, CalendarDays, Play } from "lucide-react";

import { getNews } from "@/lib/data-service";
import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { getLocalizedMedia } from "@/lib/news-media";
import { newsItemUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Homepage section — Video Highlight (Theme Engine).
 * Displays the latest news items that carry a YouTube video or self-hosted
 * video as a responsive grid with thumbnails. Each card links to the news
 * detail page. Renders nothing when no video items exist.
 */
export async function VideoHighlightSection({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const news = await getNews();
  const videoItems = news.filter(
    (item) => item.media?.youtubeId || item.media?.videoUrl,
  );
  if (videoItems.length === 0) return null;

  const items = videoItems.slice(0, 4);

  return (
    <section id="video-highlight" className="scroll-mt-28 border-y border-border/70 bg-muted/30">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
              {dict.videoHighlight.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.videoHighlight.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.videoHighlight.subtitle}
            </p>
          </div>
          <Link
            href={`/${lang}/news`}
            className="group inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {dict.videoHighlight.viewAll}
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {items.map((item, index) => {
            const title = getLocalizedText(item.title, lang);
            const { coverImage } = getLocalizedMedia(item.media, lang);
            const youtubeId = item.media?.youtubeId;
            const isFeatured = index === 0;

            return (
              <article
                key={item.id}
                className={cn(
                  "group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10",
                  isFeatured && "sm:col-span-2",
                )}
              >
                <Link
                  href={newsItemUrl(lang, item.id)}
                  className="block"
                >
                  {/* Thumbnail area */}
                  <div
                    className={cn(
                      "relative w-full overflow-hidden bg-muted",
                      isFeatured ? "aspect-[16/9]" : "aspect-video",
                    )}
                  >
                    {youtubeId ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={`https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`}
                        alt={title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          // Fallback to standard quality thumbnail
                          (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
                        }}
                      />
                    ) : coverImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={coverImage}
                        alt={title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full min-h-[180px] w-full items-center justify-center bg-gradient-to-br from-navy via-primary to-primary">
                        <Play className="size-10 text-gold/70" aria-hidden />
                      </div>
                    )}

                    {/* Play button overlay */}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/30">
                      <span className="inline-flex size-14 items-center justify-center rounded-full bg-white/90 text-primary opacity-80 shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:opacity-100">
                        <Play className="size-6 ml-0.5" aria-hidden fill="currentColor" />
                      </span>
                    </span>

                    {/* YouTube badge */}
                    {youtubeId && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white">
                        <Play className="size-3" aria-hidden fill="currentColor" />
                        YouTube
                      </span>
                    )}
                  </div>

                  {/* Card info */}
                  <div className="p-5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                        {getLocalizedText(item.category, lang)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                        <CalendarDays className="size-3" aria-hidden />
                        {formatDate(item.publishDate, lang)}
                      </span>
                    </div>
                    <h3
                      className={cn(
                        "mt-3 font-heading font-semibold text-foreground transition-colors group-hover:text-primary",
                        isFeatured ? "text-xl leading-snug" : "text-base leading-snug",
                      )}
                    >
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                      {getLocalizedText(item.excerpt, lang)}
                    </p>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
