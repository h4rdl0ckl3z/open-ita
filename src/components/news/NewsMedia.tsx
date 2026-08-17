import { Images, Video } from "lucide-react";

import { MediaGallery } from "./MediaGallery";

import { getLocalizedText } from "@/lib/i18n-utils";
import { getLocalizedMedia } from "@/lib/news-media";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import type { NewsItem } from "@/types/open-ita";

/**
 * Rich media sections for a news item (typically event posts): an embedded
 * YouTube video (lazy iframe, privacy-enhanced youtube-nocookie), a
 * self-hosted <video> player, and a photo gallery with lightbox. Renders
 * nothing for plain text posts.
 */
export function NewsMedia({
  item,
  dict,
  lang,
}: {
  item: NewsItem;
  dict: Dictionary;
  lang: Locale;
}) {
  const media = item.media;
  if (!media) return null;

  const d = dict.newsDetail;
  const { images } = getLocalizedMedia(media, lang);
  const hasVideo = Boolean(media.youtubeId || media.videoUrl);
  const hasGallery = images.length > 0;

  return (
    <div className="mt-8 space-y-7">
      {hasVideo && (
        <section aria-label={d.video}>
          <h2 className="inline-flex items-center gap-2 font-heading text-lg font-bold text-foreground">
            <Video className="size-5 text-primary" aria-hidden />
            {d.video}
          </h2>
          <div className="mt-3 space-y-5">
            {media.youtubeId && (
              <div className="aspect-video overflow-hidden rounded-2xl border border-border bg-black shadow-sm">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${media.youtubeId}`}
                  title={`${getLocalizedText(item.title, lang)} — ${d.video}`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="h-full w-full"
                />
              </div>
            )}
            {media.videoUrl && (
              <video
                src={media.videoUrl}
                controls
                preload="metadata"
                playsInline
                className="aspect-video w-full rounded-2xl border border-border bg-black shadow-sm"
              />
            )}
          </div>
        </section>
      )}

      {hasGallery && (
        <section aria-label={d.gallery}>
          <h2 className="inline-flex items-center gap-2 font-heading text-lg font-bold text-foreground">
            <Images className="size-5 text-primary" aria-hidden />
            {d.gallery}
          </h2>
          <MediaGallery
            className="mt-3"
            images={images}
            title={getLocalizedText(item.title, lang)}
            alt={getLocalizedText(item.title, lang)}
            openLabel={d.galleryOpen}
            closeLabel={d.galleryClose}
            prevLabel={d.galleryPrev}
            nextLabel={d.galleryNext}
            counterLabel={d.galleryOf}
          />
        </section>
      )}
    </div>
  );
}
