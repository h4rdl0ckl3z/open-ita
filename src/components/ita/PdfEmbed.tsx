"use client";

import { useState } from "react";
import { Download, Eye, FileText, ExternalLink, X } from "lucide-react";

import { isEmbeddablePdf } from "@/lib/pdf-url";
import { cn } from "@/lib/utils";

/**
 * In-browser PDF viewer (`docs/update/1.md` §1) — lets assessors and citizens
 * inspect O1–O41 disclosure documents without downloading them first.
 *
 * Only **local / same-origin** PDF URLs are embedded (`isEmbeddablePdf`, see
 * `@/lib/pdf-url`); external URLs keep working through the open/download
 * links in the toolbar. A client component so the iframe mounts only where a
 * real PDF URL exists.
 */
export { isEmbeddablePdf };


export interface PdfEmbedLabels {
  open: string;
  download: string;
  close?: string;
}

/** Full-size embeddable PDF frame — toolbar (open / download) + iframe. */
export function PdfEmbed({
  url,
  title,
  labels,
  className,
}: {
  url: string;
  title: string;
  labels: PdfEmbedLabels;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/30 px-4 py-2.5">
        <FileText className="size-4 shrink-0 text-primary" aria-hidden />
        <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
          {title}
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ExternalLink className="size-3.5" aria-hidden />
          {labels.open}
        </a>
        <a
          href={url}
          download
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Download className="size-3.5" aria-hidden />
          {labels.download}
        </a>
      </div>
      <iframe
        src={url}
        title={title}
        className="h-[70vh] w-full bg-background"
      />
    </div>
  );
}

/** Toggle button that lazily mounts a `PdfEmbed` inline (per-row previews). */
export function PdfPreviewButton({
  url,
  title,
  labels,
  className,
}: {
  url: string;
  title: string;
  labels: PdfEmbedLabels & { view: string };
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-foreground ring-1 ring-border transition-colors hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        {open ? (
          <X className="size-3.5" aria-hidden />
        ) : (
          <Eye className="size-3.5" aria-hidden />
        )}
        {open ? labels.close ?? labels.view : labels.view}
      </button>
      {open && (
        <PdfEmbed
          url={url}
          title={title}
          labels={{ open: labels.open, download: labels.download }}
          className="mt-3"
        />
      )}
    </div>
  );
}
