"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { CalendarDays, Images } from "lucide-react";

import { ImageViewer } from "@/components/news/ImageViewer";
import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { getLocalizedMedia } from "@/lib/news-media";
import { newsItemUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { NewsItem } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Client-side photo gallery grid with lightbox viewer. Each album card
 * opens the ImageViewer to browse all photos in-place; the title still
 * links to the news detail page.
 */
export function PhotoGalleryGrid({
  albums,
  dict,
  lang,
}: {
  albums: NewsItem[];
  dict: Dictionary;
  lang: Locale;
}) {
  const [viewerAlbum, setViewerAlbum] = useState<NewsItem | null>(null);
  const [viewerIndex, setViewerIndex] = useState(0);
  const closeViewer = useCallback(() => setViewerAlbum(null), []);

  function openViewer(album: NewsItem, imageIndex: number) {
    setViewerAlbum(album);
    setViewerIndex(imageIndex);
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((album, index) => {
          const { coverImage, images } = getLocalizedMedia(album.media, lang);
          const title = getLocalizedText(album.title, lang);
          const albumImages = images.length > 0 ? images : coverImage ? [coverImage] : [];
          const photoCount = albumImages.length || 1;

          return (
            <article
              key={album.id}
              className={cn(
                "group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10",
                // First item spans 2 columns on large screens for visual variety
                index === 0 && "lg:col-span-2 lg:row-span-2",
              )}
            >
              {/* Cover image — click opens lightbox */}
              <button
                type="button"
                onClick={() => openViewer(album, 0)}
                aria-label={`${dict.photoGallery.openAlbum}: ${title}`}
                className={cn(
                  "relative w-full overflow-hidden bg-muted text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  index === 0 ? "aspect-[16/10] lg:aspect-auto lg:h-full" : "aspect-[3/2]",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {coverImage ? (
                  <img
                    src={coverImage}
                    alt={title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full min-h-[160px] w-full items-center justify-center bg-gradient-to-br from-navy via-primary to-primary">
                    <Images className="size-8 text-gold/70" aria-hidden />
                  </div>
                )}

                {/* Photo count badge */}
                <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                  <Images className="size-3.5" aria-hidden />
                  {photoCount} {dict.photoGallery.photoCount}
                </span>

                {/* Hover overlay */}
                <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/25">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                    <Images className="size-3.5" aria-hidden />
                    {dict.photoGallery.openAlbum}
                  </span>
                </span>
              </button>

              {/* Card info */}
              <div className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    {getLocalizedText(album.category, lang)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <CalendarDays className="size-3" aria-hidden />
                    {formatDate(album.publishDate, lang)}
                  </span>
                </div>
                <h3
                  className={cn(
                    "mt-2.5 font-heading font-semibold text-foreground transition-colors group-hover:text-primary",
                    index === 0 ? "text-lg leading-snug" : "text-sm leading-snug",
                  )}
                >
                  <Link
                    href={newsItemUrl(lang, album.id)}
                    className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    {title}
                  </Link>
                </h3>
                {index === 0 && (
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                    {getLocalizedText(album.excerpt, lang)}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Lightbox */}
      {viewerAlbum && (() => {
        const { coverImage, images } = getLocalizedMedia(viewerAlbum.media, lang);
        const albumImages = images.length > 0 ? images : coverImage ? [coverImage] : [];
        return albumImages.length > 0 ? (
          <ImageViewer
            images={albumImages}
            alt={getLocalizedText(viewerAlbum.title, lang)}
            title={getLocalizedText(viewerAlbum.title, lang)}
            initialIndex={viewerIndex}
            onClose={closeViewer}
            closeLabel={dict.newsDetail.galleryClose}
            prevLabel={dict.newsDetail.galleryPrev}
            nextLabel={dict.newsDetail.galleryNext}
            counterLabel={dict.newsDetail.galleryOf}
          />
        ) : null;
      })()}
    </>
  );
}
