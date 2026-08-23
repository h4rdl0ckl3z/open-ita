import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getGalleryAlbums } from "@/lib/data-service";
import { navUrl } from "@/lib/nav-url";

import { PhotoGalleryGrid } from "./PhotoGalleryGrid";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Homepage section — Photo Gallery (Theme Engine).
 * Server Component that fetches gallery data and delegates rendering
 * to the client `PhotoGalleryGrid` (which handles lightbox state).
 * Renders nothing when no gallery albums exist.
 */
export async function PhotoGallerySection({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const albums = await getGalleryAlbums();
  if (albums.length === 0) return null;

  const items = albums.slice(0, 6);

  return (
    <section id="photo-gallery" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
              {dict.photoGallery.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.photoGallery.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.photoGallery.subtitle}
            </p>
          </div>
          <Link
            href={navUrl("gallery", lang)}
            className="group inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {dict.photoGallery.viewAll}
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>

        <div className="mt-10">
          <PhotoGalleryGrid albums={items} dict={dict} lang={lang} />
        </div>
      </div>
    </section>
  );
}
