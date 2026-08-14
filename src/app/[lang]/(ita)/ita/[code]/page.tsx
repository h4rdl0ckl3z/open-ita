import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Download,
  FileDown,
  FolderOpen,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { RelatedDocRow } from "@/components/RelatedDocRow";
import { getDictionary, getLocale } from "@/i18n/request";
import { categoryLabel, itaCodeSlug } from "@/lib/categories";
import { navUrl, newsItemUrl } from "@/lib/nav-url";
import {
  getDocumentByCode,
  getDocuments,
  getRelatedDocuments,
  getRelatedNewsForDocument,
} from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import { renderTiptap } from "@/lib/tiptap-render";
import type { Locale } from "@/i18n/config";
import type { NewsItem } from "@/types/open-ita";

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
    title: `${doc.itaCode} — ${doc.title[lang]}`,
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

  const [related, relatedNews] = await Promise.all([
    getRelatedDocuments(doc),
    getRelatedNewsForDocument(doc),
  ]);
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  return (
    <>
      <PageHeader
          crumbs={[
            { label: dict.nav.home, href: navUrl("home", lang) },
            { label: dict.nav.ita, href: navUrl("ita", lang) },
            { label: `ITA ${doc.itaCode}` },
          ]}
          eyebrow={dict.docDetail.eyebrow}
          title={`${doc.itaCode} — ${doc.title[lang]}`}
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

            {/* Rich post content — authored in the Tiptap editor (/admin/ita) */}
            {doc.content && (
              <article
                className="ita-prose mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8"
                dangerouslySetInnerHTML={{ __html: renderTiptap(doc.content[lang]) }}
              />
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
                  {doc.title[lang]}
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {dict.docDetail.about}
                </p>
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
                      {doc.fileSize}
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
                  <a href={doc.fileUrl} download>
                    <Download data-icon="inline-start" aria-hidden />
                    {dict.docDetail.download}
                  </a>
                </Button>
              </aside>
            </div>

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

function RelatedNewsRow({ item, lang }: { item: NewsItem; lang: Locale }) {
  return (
    <Link
      href={newsItemUrl(lang, item.id)}
      className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:border-primary/30 hover:shadow-sm"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Badge variant="secondary" className="shrink-0">
          {item.category[lang]}
        </Badge>
        <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary">
          {item.title[lang]}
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
