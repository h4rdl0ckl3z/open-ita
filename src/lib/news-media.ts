import type { Locale } from "@/i18n/config";
import type { NewsItem } from "@/types/open-ita";

/**
 * Resolve the cover image + photo gallery for a news item in the current
 * language. Posts can carry a per-language media block (`media.localized.th`
 * / `.en`) — separate cover and gallery sets per language — falling back to
 * the legacy single `media.coverImage` / `media.images` fields (the Thai
 * editor keeps those in sync, so older posts and non-localized posts keep
 * rendering).
 */
export function getLocalizedMedia(
  media: NewsItem["media"] | undefined,
  lang: Locale,
): { coverImage?: string; images: string[] } {
  if (!media) return { images: [] };
  const localized = media.localized?.[lang];
  return {
    coverImage: localized?.coverImage ?? media.coverImage,
    images:
      localized?.images && localized.images.length > 0
        ? localized.images
        : (media.images ?? []),
  };
}
