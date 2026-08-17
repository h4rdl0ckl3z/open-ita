import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  FileDown,
  FileText,
  FolderOpen,
  Link2,
  ListChecks,
  Network,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { OrgChartCanvas } from "@/components/org-chart/OrgChartCanvas";
import { PdfEmbed } from "@/components/ita/PdfEmbed";
import { isEmbeddablePdf } from "@/lib/pdf-url";
import { RelatedDocRow } from "@/components/RelatedDocRow";
import { getDictionary, getLocale } from "@/i18n/request";
import { categoryLabel, itaCodeSlug } from "@/lib/categories";
import { getLocalizedText } from "@/lib/i18n-utils";
import { itaDocUrl, navUrl, newsItemUrl } from "@/lib/nav-url";
import {
  getDocumentByCode,
  getDocuments,
  getIndicators,
  getItaYearLinks,
  getPostByItaId,
  getRelatedDocuments,
  getRelatedNewsForDocument,
} from "@/lib/data-service";
import { renderTiptap } from "@/lib/tiptap-render";
import { cn } from "@/lib/utils";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";
import type {
  ItaComponentStatus,
  ItaDataComponent,
  NewsItem,
} from "@/types/open-ita";
import type { Dictionary } from "@/i18n/request";

export async function generateStaticParams() {
  const documents = await getDocuments();
  return documents.map((doc) => ({ code: itaCodeSlug(doc.itaCode) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const [dict, lang, doc] = await Promise.all([
    getDictionary(),
    getLocale(),
    getDocumentByCode(code),
  ]);
  if (!doc) {
    return { title: dict.docDetail.notFoundTitle };
  }
  return buildMetadata({
    lang,
    path: `/ita/${itaCodeSlug(doc.itaCode)}`,
    title: `${doc.itaCode} — ${getLocalizedText(doc.title, lang)}`,
    description: dict.docDetail.about,
  });
}

export default async function ItaDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [dict, lang, doc] = await Promise.all([
    getDictionary(),
    getLocale(),
    getDocumentByCode(code),
  ]);

  if (!doc) notFound();

  const [related, relatedNews, post, allIndicators, yearLinks] =
    await Promise.all([
      getRelatedDocuments(doc),
      getRelatedNewsForDocument(doc),
      getPostByItaId(doc.itaCode),
      getIndicators(),
      getItaYearLinks(doc.itaCode),
    ]);
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  // O1–O41 ordered indicator list for the prev/next strip — the removed
  // site-wide sidebar used to provide this "jump to the neighbouring
  // indicator" navigation; without it the strip keeps the sequence.
  const orderedIndicators = [...allIndicators].sort((a, b) => {
    const num = (code: string) => Number.parseInt(code.replace(/\D/g, ""), 10);
    return num(a.itaCode) - num(b.itaCode);
  });
  const currentIndex = orderedIndicators.findIndex(
    (indicator) => indicator.itaCode === doc.itaCode,
  );
  const prevIndicator =
    currentIndex > 0 ? orderedIndicators[currentIndex - 1] : null;
  const nextIndicator =
    currentIndex >= 0 && currentIndex < orderedIndicators.length - 1
      ? orderedIndicators[currentIndex + 1]
      : null;

  // The post linked to this indicator (posts.ita_id) carries the disclosure
  // body and the structured data-component checklist authored in the editor.
  const disclosureBody = post?.content ? renderTiptap(post.content[lang]) : "";
  const components = post?.content?.components ?? [];

  return (
    <>
      <PageHeader
          crumbs={[
            { label: dict.nav.home, href: navUrl("home", lang) },
            { label: dict.nav.ita, href: navUrl("ita", lang) },
            { label: `ITA ${doc.itaCode}` },
          ]}
          eyebrow={dict.docDetail.eyebrow}
          title={`${doc.itaCode} — ${getLocalizedText(doc.title, lang)}`}
          subtitle={`${categoryLabel(dict, doc.category)} · ${formatDate(
            doc.publishDate,
            lang,
          )}`}
        />

        <section className="bg-background">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
            <Link
              href={navUrl("ita", lang)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {dict.docDetail.back}
            </Link>

            {/* Prev / next indicator — walks the O1–O41 sequence in place
                of the removed site-wide sidebar. */}
            {(prevIndicator || nextIndicator) && (
              <div className="mt-6 flex items-stretch justify-between gap-3">
                {prevIndicator ? (
                  <Link
                    href={itaDocUrl(lang, itaCodeSlug(prevIndicator.itaCode))}
                    className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-border bg-card p-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <ArrowLeft
                      className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                      aria-hidden
                    />
                    <span className="min-w-0">
                      <span className="block text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                        {dict.docDetail.prevIndicator}
                      </span>
                      <span className="block truncate text-sm font-medium text-foreground">
                        {prevIndicator.itaCode} · {getLocalizedText(prevIndicator.title, lang)}
                      </span>
                    </span>
                  </Link>
                ) : (
                  <span className="flex-1" aria-hidden />
                )}
                {nextIndicator ? (
                  <Link
                    href={itaDocUrl(lang, itaCodeSlug(nextIndicator.itaCode))}
                    className="group flex min-w-0 flex-1 items-center justify-end gap-2.5 rounded-xl border border-border bg-card p-3 text-right shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span className="min-w-0">
                      <span className="block text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                        {dict.docDetail.nextIndicator}
                      </span>
                      <span className="block truncate text-sm font-medium text-foreground">
                        {nextIndicator.itaCode} · {getLocalizedText(nextIndicator.title, lang)}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                      aria-hidden
                    />
                  </Link>
                ) : (
                  <span className="flex-1" aria-hidden />
                )}
              </div>
            )}

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
              {/* Main content */}
              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
                <Badge
                  variant="outline"
                  className="rounded-md font-mono text-xs"
                >
                  ITA {doc.itaCode}
                </Badge>
                <h2 className="mt-4 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                  {getLocalizedText(doc.title, lang)}
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {dict.docDetail.about}
                </p>

                {/* In-browser PDF viewer — assessors inspect the disclosure
                    without downloading first (`docs/update/1.md` §1). */}
                {isEmbeddablePdf(doc.documentUrl) && (
                  <div className="mt-6">
                    <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      <FileText className="size-3.5 text-primary" aria-hidden />
                      {dict.docDetail.viewerTitle}
                    </p>
                    <PdfEmbed
                      url={doc.documentUrl}
                      title={getLocalizedText(doc.title, lang)}
                      labels={{
                        open: dict.docDetail.openNewTab,
                        download: dict.docDetail.download,
                      }}
                      className="mt-3"
                    />
                  </div>
                )}
              </div>

              {/* Meta sidebar */}
              <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
                <dl className="space-y-5 text-sm">
                  <div>
                    <dt className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      <FolderOpen className="size-3.5 text-primary" aria-hidden />
                      {dict.docDetail.category}
                    </dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {categoryLabel(dict, doc.category)}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      <Calendar className="size-3.5 text-primary" aria-hidden />
                      {dict.docDetail.published}
                    </dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {formatDate(doc.publishDate, lang)}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      <FileDown className="size-3.5 text-primary" aria-hidden />
                      {dict.docDetail.size}
                    </dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {doc.fileSizeLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      <Download className="size-3.5 text-primary" aria-hidden />
                      {dict.docDetail.downloads}
                    </dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {nf.format(doc.downloadCount)}
                    </dd>
                  </div>
                </dl>
                <Button asChild className="mt-7 w-full">
                  <a href={doc.documentUrl} download>
                    <Download data-icon="inline-start" aria-hidden />
                    {dict.docDetail.download}
                  </a>
                </Button>

                {/* Related source links — the latest fiscal year's internal /
                    external URLs from ita_year (same sources as the per-year
                    evaluation page). */}
                {yearLinks &&
                  (yearLinks.internalUrl || yearLinks.externalUrl) && (
                    <div className="mt-7">
                      <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        <Link2 className="size-3.5 text-primary" aria-hidden />
                        {dict.docDetail.linksLabel}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground/70">
                        {dict.docDetail.linksYear}: {yearLinks.year}
                      </p>
                      <div className="mt-2.5 flex flex-col gap-2">
                        {yearLinks.internalUrl && (
                          <a
                            href={yearLinks.internalUrl}
                            className="group/link inline-flex max-w-full items-center gap-1.5 rounded-lg bg-primary/5 px-2.5 py-1.5 text-xs font-medium text-foreground ring-1 ring-primary/15 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                          >
                            <Link2 className="size-3.5 shrink-0 text-primary" aria-hidden />
                            <span className="truncate">
                              {dict.docDetail.internalLink}
                            </span>
                          </a>
                        )}
                        {yearLinks.externalUrl && (
                          <a
                            href={yearLinks.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/link inline-flex max-w-full items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1.5 text-xs font-medium text-foreground ring-1 ring-border transition-colors hover:bg-muted/70 hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                          >
                            <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                            <span className="truncate">
                              {dict.docDetail.externalLink}
                            </span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
              </aside>
            </div>

            {/* O1 — live org chart embedded directly on the indicator page
                (read-only canvas, same document as /org-chart) so citizens
                see the structure without leaving the document. */}
            {doc.itaCode === "O1" && (
              <div className="mt-14">
                <div className="flex flex-wrap items-center gap-2">
                  <Network className="size-5 text-primary" aria-hidden />
                  <h2 className="font-heading text-xl font-bold text-foreground">
                    {dict.orgChart.title}
                  </h2>
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {dict.orgChart.intro}
                </p>
                <div className="mt-6">
                  <OrgChartCanvas dict={dict} lang={lang} />
                </div>
              </div>
            )}

            {/* Composed disclosure + data-component checklist */}
            {(disclosureBody || components.length > 0) && (
              <div className="mt-14">
                <div className="flex flex-wrap items-center gap-2">
                  <ListChecks className="size-5 text-primary" aria-hidden />
                  <h2 className="font-heading text-xl font-bold text-foreground">
                    {dict.docDetail.components.title}
                  </h2>
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {dict.docDetail.components.hint}
                </p>

                {disclosureBody && (
                  <div
                    className="prose-ita mt-6 max-w-3xl rounded-2xl border border-border bg-card p-5 sm:p-8"
                    dangerouslySetInnerHTML={{ __html: disclosureBody }}
                  />
                )}

                {components.length > 0 && (
                  <div className="mt-6 flex flex-col gap-3">
                    {components.map((component) => (
                      <ComponentCard
                        key={component.code}
                        component={component}
                        lang={lang}
                        dict={dict}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Related documents */}
            {related.length > 0 && (
              <div className="mt-14">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  {dict.docDetail.related}
                </h2>
                <div className="mt-5 flex flex-col gap-3">
                  {related.map((doc) => (
                    <RelatedDocRow key={doc.id} doc={doc} lang={lang} />
                  ))}
                </div>
              </div>
            )}

            {/* Related news (cross-link) */}
            {relatedNews.length > 0 && (
              <div className="mt-14">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  {dict.docDetail.relatedNews}
                </h2>
                <div className="mt-5 flex flex-col gap-3">
                  {relatedNews.map((item) => (
                    <RelatedNewsRow key={item.id} item={item} lang={lang} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
    </>
  );
}

const COMPONENT_STATUS_STYLES: Record<ItaComponentStatus, string> = {
  published:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300",
  ready: "bg-gold/15 text-gold-foreground ring-gold/40 dark:text-gold",
  in_progress:
    "bg-blue-500/10 text-blue-700 ring-blue-500/25 dark:text-blue-300",
  pending: "bg-muted text-muted-foreground ring-border dark:text-muted-foreground",
};

/** One row of the public data-component checklist for an indicator. */
function ComponentCard({
  component,
  lang,
  dict,
}: {
  component: ItaDataComponent;
  lang: Locale;
  dict: Dictionary;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Badge
            variant="outline"
            className="shrink-0 rounded-md font-mono text-[11px]"
          >
            {component.code}
          </Badge>
          <h3 className="min-w-0 text-sm leading-snug font-semibold text-foreground">
            {getLocalizedText(component.title, lang)}
          </h3>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ring-1",
            COMPONENT_STATUS_STYLES[component.status],
          )}
        >
          {component.status === "published" && (
            <CheckCircle2 className="size-3" aria-hidden />
          )}
          {dict.docDetail.components.statuses[component.status]}
        </span>
      </div>

      {component.fileUrls.filter(Boolean).length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-medium text-muted-foreground">
            {dict.docDetail.components.evidence}
          </p>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {component.fileUrls
              .filter(Boolean)
              .map((url, index) => (
                <li key={`${component.code}-${index}`}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex max-w-full items-center gap-1.5 break-all text-sm font-medium text-primary transition-colors hover:text-primary/80 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <ExternalLink
                      className="size-3.5 shrink-0"
                      aria-hidden
                    />
                    {url}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      )}

      {getLocalizedText(component.notes, lang) && (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">
            {dict.docDetail.components.notes}:{" "}
          </span>
          {getLocalizedText(component.notes, lang)}
        </p>
      )}
    </div>
  );
}

function RelatedNewsRow({ item, lang }: { item: NewsItem; lang: Locale }) {
  return (
    <Link
      href={newsItemUrl(lang, item.id)}
      className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:border-primary/30 hover:shadow-sm"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Badge variant="secondary" className="shrink-0">
          {getLocalizedText(item.category, lang)}
        </Badge>
        <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary">
          {getLocalizedText(item.title, lang)}
        </p>
        <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
          {formatDate(item.publishDate, lang)}
        </span>
      </div>
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
        aria-hidden
      />
    </Link>
  );
}
