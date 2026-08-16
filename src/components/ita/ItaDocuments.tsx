import Link from "next/link";
import { ArrowRight, Calendar, ChevronRight, Download, FileDown } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { categoryLabel, itaCodeSlug } from "@/lib/categories";
import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { itaDocUrl, navUrl } from "@/lib/nav-url";
import type { ItaDocument } from "@/types/ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

export function ItaDocuments({
  dict,
  lang,
  documents,
}: {
  dict: Dictionary;
  lang: Locale;
  documents: ItaDocument[];
}) {
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  return (
    <section id="documents" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
              {dict.documents.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.documents.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.documents.subtitle}
            </p>
          </div>
          <Button asChild variant="ghost" className="w-fit shrink-0 text-primary">
            <Link href={navUrl("ita", lang)}>
              {dict.documents.viewAll}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        </div>

        <div className="mt-10 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {documents.map((doc) => (
            <article
              key={doc.id}
              className="grid grid-cols-1 items-center gap-3 p-5 transition-colors hover:bg-muted/50 sm:grid-cols-[1fr_auto] sm:gap-6 sm:p-6"
            >
              <Link
                href={itaDocUrl(lang, itaCodeSlug(doc.itaCode))}
                className="group/mini flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Badge
                  variant="outline"
                  className="shrink-0 rounded-md font-mono text-[11px]"
                >
                  ITA {doc.itaCode}
                </Badge>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-medium text-foreground transition-colors group-hover/mini:text-primary">
                    {getLocalizedText(doc.title, lang)}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-medium text-primary">
                      {categoryLabel(dict, doc.category)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3" aria-hidden />
                      <span className="sr-only">{dict.documents.published}: </span>
                      {formatDate(doc.publishDate, lang)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileDown className="size-3" aria-hidden />
                      <span className="sr-only">{dict.documents.size}: </span>
                      {doc.fileSizeLabel}
                    </span>
                  </div>
                </div>
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover/mini:translate-x-0.5 group-hover/mini:text-primary"
                  aria-hidden
                />
              </Link>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Download className="size-3.5" aria-hidden />
                  <span aria-hidden>{nf.format(doc.downloadCount)}</span>
                  <span className="sr-only">
                    {dict.documents.downloads}: {nf.format(doc.downloadCount)}
                  </span>
                </span>
                <Button asChild variant="outline" size="sm">
                  <a href={doc.documentUrl} download>
                    <Download data-icon="inline-start" aria-hidden />
                    {dict.documents.download}
                  </a>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
