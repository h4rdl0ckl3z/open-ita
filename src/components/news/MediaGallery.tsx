"use client";

import { useCallback, useState } from "react";
import { Expand } from "lucide-react";

import { ImageViewer } from "./ImageViewer";

import { cn } from "@/lib/utils";
import Image from "next/image";

/**
 * Photo gallery for a news article — a grid of thumbnails that opens the
 * shared fullscreen `ImageViewer` lightbox (focus trap, aria-labelledby,
 * Esc/arrow keys). Server pages render this client component for
 * NewsItem.media.images.
 */
export function MediaGallery({
  images,
  alt,
  title,
  openLabel,
  closeLabel,
  prevLabel,
  nextLabel,
  counterLabel,
  className,
}: {
  images: string[];
  /** Accessible description reused for the images, e.g. the article title. */
  alt: string;
  /** Accessible name of the viewer — used by the dialog heading (aria-labelledby). */
  title: string;
  openLabel: string;
  closeLabel: string;
  prevLabel: string;
  nextLabel: string;
  /** Joining word for the lightbox counter, e.g. "of" → "Photo 2 of 5". */
  counterLabel: string;
  className?: string;
}) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const closeViewer = useCallback(() => setViewerIndex(null), []);

  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3", className)}>
      {images.map((src, index) => (
        <button
          key={src + index}
          type="button"
          onClick={() => setViewerIndex(index)}
          aria-label={openLabel}
          className="group/thumb relative aspect-[3/2] cursor-pointer overflow-hidden rounded-xl border border-border bg-muted shadow-sm transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:-translate-y-0.5 hover:shadow-lg"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <Image
            src={src}
            alt={`${alt} ${index + 1}`}
            width={120}
            height={60}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover/thumb:scale-105"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover/thumb:bg-black/25">
            <Expand
              aria-hidden
              className="size-6 text-white opacity-0 drop-shadow transition-opacity duration-300 group-hover/thumb:opacity-100"
            />
          </span>
        </button>
      ))}

      {viewerIndex !== null && (
        <ImageViewer
          images={images}
          alt={alt}
          title={title}
          initialIndex={viewerIndex}
          onClose={closeViewer}
          closeLabel={closeLabel}
          prevLabel={prevLabel}
          nextLabel={nextLabel}
          counterLabel={counterLabel}
        />
      )}
    </div>
  );
}
