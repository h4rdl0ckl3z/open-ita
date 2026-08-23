"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Expand, Images } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ImageViewer } from "./ImageViewer";

import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { getLocalizedMedia } from "@/lib/news-media";
import { newsItemUrl } from "@/lib/nav-url";
import type { NewsItem } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";
import Image from "next/image";

/**
 * Album card for the /gallery page. Clicking the cover opens the shared
 * `ImageViewer` lightbox to browse every photo of the album in place; the
 * title, excerpt and CTA still link to the news detail page.
 */
export function AlbumCard({
  album,
  dict,
  lang,
}: {
  album: NewsItem;
  dict: Dictionary;
  lang: Locale;
}) {
  // Hooks must run before any early return (rules-of-hooks).
  const [viewerOpen, setViewerOpen] = useState(false);
  const closeViewer = useCallback(() => setViewerOpen(false), []);

  const { coverImage, images } = getLocalizedMedia(album.media, lang);
  // Defensive — getGalleryAlbums() only returns items with a cover image.
  if (!coverImage) return null;

  const albumImages = images.length > 0 ? images : [coverImage];

  return (
    <article className="group h-full">
      {/** The hover lift lives on an inner wrapper (NOT the article): the
          fixed-position ImageViewer below must never sit inside a transformed
          containing block, or it would be confined to the card box instead of
          the viewport while hovered. */}
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
      <button
        type="button"
        onClick={() => setViewerOpen(true)}
        aria-label={dict.gallery.openAlbum}
        className="relative aspect-[3/2] cursor-pointer overflow-hidden bg-muted text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Image
          src={coverImage}
          alt={getLocalizedText(album.title, lang)}
          width={120}
          height={60}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          <Images className="size-3.5" aria-hidden />
          {albumImages.length} {dict.gallery.photos}
        </span>
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/25">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
            <Expand className="size-3.5" aria-hidden />
            {dict.gallery.openAlbum}
          </span>
        </span>
      </button>

      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <Badge variant="secondary">{getLocalizedText(album.category, lang)}</Badge>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <CalendarDays className="size-3.5" aria-hidden />
            {formatDate(album.publishDate, lang)}
          </span>
        </div>
        <h2 className="font-heading text-base leading-snug font-semibold text-foreground transition-colors group-hover:text-primary">
          <Link
            href={newsItemUrl(lang, album.id)}
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {getLocalizedText(album.title, lang)}
          </Link>
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
          {getLocalizedText(album.excerpt, lang)}
        </p>
        <Link
          href={newsItemUrl(lang, album.id)}
          className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-medium text-primary transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {dict.gallery.viewAlbum}
          <ArrowRight
            className="size-4 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden
          />
        </Link>
      </div>
      </div>

      {viewerOpen && (
        <ImageViewer
          images={albumImages}
          alt={getLocalizedText(album.title, lang)}
          title={getLocalizedText(album.title, lang)}
          onClose={closeViewer}
          closeLabel={dict.newsDetail.galleryClose}
          prevLabel={dict.newsDetail.galleryPrev}
          nextLabel={dict.newsDetail.galleryNext}
          counterLabel={dict.newsDetail.galleryOf}
        />
      )}
    </article>
  );
}
