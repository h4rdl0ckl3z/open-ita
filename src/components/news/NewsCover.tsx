import { ImageIcon, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import Image from "next/image";

/**
 * Uniform 3:2 cover area for news cards and the homepage feed. Renders the
 * real photo when `src` is set, otherwise a branded placeholder (navy→royal
 * gradient tile with the post-kind icon). Every card keeps the same footprint
 * either way, so grid rows stay aligned whether or not a post has a cover.
 *
 * The placeholder is decorative (aria-hidden) — the article title already
 * labels the card for assistive tech.
 */
export function NewsCover({
  src,
  alt,
  icon: Icon = ImageIcon,
  loading = "lazy",
  className,
}: {
  /** Cover image URL; omit to render the placeholder. */
  src?: string;
  /** Image alt text (used only when a real photo renders). */
  alt: string;
  /** Icon shown in the placeholder, e.g. the post kind (news/notice/job). */
  icon?: LucideIcon;
  /** Loading strategy — pass "eager" for above-the-fold heroes. */
  loading?: "lazy" | "eager";
  className?: string;
}) {
  return (
    <div
      aria-hidden={!src}
      className={cn(
        "relative aspect-[3/2] w-full overflow-hidden bg-muted",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <Image
          src={src}
          alt={alt}
          width={120}
          height={60}
          loading={loading}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy via-primary to-primary">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-white/10 text-gold shadow-sm ring-1 ring-white/15 backdrop-blur-sm">
            <Icon className="size-7" aria-hidden />
          </span>
        </div>
      )}
    </div>
  );
}
