import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, ChevronRight, Download, FileText, Newspaper } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { NewsCover } from "@/components/news/NewsCover";
import { NewsMedia } from "@/components/news/NewsMedia";
import { PageHeader } from "@/components/PageHeader";
import { RelatedDocRow } from "@/components/RelatedDocRow";
import { getDictionary, getLocale, type Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import { getLocalizedMedia } from "@/lib/news-media";
import {
  getNews,
  getNewsById,
  getRelatedDocumentsForNews,
  getRelatedNews,
} from "@/lib/data-service";
import { buildMetadata, newsArticleJsonLd } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { navUrl, newsItemUrl } from "@/lib/nav-url";
import type { NewsItem } from "@/types/open-ita";

export async function generateStaticParams() {
  const news = await getNews();
  return news.map((item) => ({ id: item.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const [dict, lang, item] = await Promise.all([
    getDictionary(),
    getLocale(),
    getNewsById(id),
  ]);
  if (!item) {
    return { title: dict.newsDetail.notFoundTitle };
  }
  return buildMetadata({
    lang,
    path: `/news/${item.id}`,
    title: getLocalizedText(item.title, lang),
    description: getLocalizedText(item.excerpt, lang),
    // Use the cover image (if any) as the social share card.
    image: getLocalizedMedia(item.media, lang).coverImage,
    type: "article",
  });
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [dict, lang, item] = await Promise.all([
    getDictionary(),
    getLocale(),
    getNewsById(id),
  ]);

  if (!item) notFound();

  const [related, relatedDocs] = await Promise.all([
    getRelatedNews(item),
    getRelatedDocumentsForNews(item),
  ]);
  const paragraphs = getLocalizedText(item.body, lang).split("\n\n");

  return (
    <>
      <Script
        id="news-article-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            newsArticleJsonLd(lang, item.id, {
              headline: getLocalizedText(item.title, lang),
              description: getLocalizedText(item.excerpt, lang),
              datePublished: item.publishDate,
              category: getLocalizedText(item.category, lang),
            }),
          ),
        }}
      />
      <PageHeader
          crumbs={[
            { label: dict.nav.home, href: navUrl("home", lang) },
            { label: dict.nav.news, href: navUrl("news", lang) },
            { label: getLocalizedText(item.title, lang) },
          ]}
          eyebrow={dict.newsDetail.eyebrow}
          title={getLocalizedText(item.title, lang)}
          subtitle={`${getLocalizedText(item.category, lang)} · ${formatDate(item.publishDate, lang)}`}
        />

        <section className="bg-background">
          <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:py-16">
            <Link
              href={navUrl("news", lang)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {dict.newsDetail.back}
            </Link>

            <article className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              {/* Always-rendered 3:2 hero — real photo or branded placeholder,
                  so every article opens with the same cover footprint whether
                  or not the post has media. */}
              <NewsCover
                src={getLocalizedMedia(item.media, lang).coverImage}
                alt={getLocalizedText(item.title, lang)}
                icon={Newspaper}
                loading="eager"
              />
              <div className="p-5 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border pb-6">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {dict.newsDetail.category}:
                    </span>
                    <Badge variant="secondary">{getLocalizedText(item.category, lang)}</Badge>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <CalendarDays className="size-3.5" aria-hidden />
                    {dict.newsDetail.published}: {formatDate(item.publishDate, lang)}
                  </span>
                </div>
                <div className="mt-6 space-y-5">
                  {paragraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-[15px] leading-7 text-foreground/85 sm:text-base sm:leading-8"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                <NewsMedia item={item} dict={dict} lang={lang} />

                {item.fileUrl && (
                  <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-border bg-muted/40 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <FileText className="size-5" aria-hidden />
                      </span>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          {dict.newsDetail.attachment}
                        </p>
                        {item.fileSize && (
                          <p className="mt-0.5 text-sm font-semibold text-foreground">
                            PDF · {item.fileSize}
                          </p>
                        )}
                      </div>
                    </div>
                    <a
                      href={item.fileUrl}
                      download
                      className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto"
                    >
                      <Download className="size-4" aria-hidden />
                      {dict.newsDetail.attachmentDownload}
                    </a>
                  </div>
                )}
              </div>
            </article>

            {related.length > 0 && (
              <div className="mt-14">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  {dict.newsDetail.related}
                </h2>
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  {related.map((item) => (
                    <RelatedCard key={item.id} item={item} dict={dict} lang={lang} />
                  ))}
                </div>
              </div>
            )}

            {/* Related documents (cross-link) */}
            {relatedDocs.length > 0 && (
              <div className="mt-14">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  {dict.newsDetail.relatedDocs}
                </h2>
                <div className="mt-5 flex flex-col gap-3">
                  {relatedDocs.map((doc) => (
                    <RelatedDocRow key={doc.id} doc={doc} lang={lang} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
    </>
  );
}

function RelatedCard({
  item,
  dict,
  lang,
}: {
  item: NewsItem;
  dict: Dictionary;
  lang: Locale;
}) {
  return (
    <Link
      href={newsItemUrl(lang, item.id)}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:border-primary/30 hover:shadow-md"
    >
      {/* Same 3:2 cover treatment as the news list cards. */}
      <NewsCover
        src={getLocalizedMedia(item.media, lang).coverImage}
        alt={getLocalizedText(item.title, lang)}
        icon={Newspaper}
      />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{getLocalizedText(item.category, lang)}</Badge>
          <span className="text-xs text-muted-foreground">
            {formatDate(item.publishDate, lang)}
          </span>
        </div>
        <p className="mt-3 flex-1 text-sm leading-snug font-medium text-foreground transition-colors group-hover:text-primary">
          {getLocalizedText(item.title, lang)}
        </p>
        <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
          {dict.news.readMore}
          <ChevronRight
            className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
            aria-hidden
          />
        </span>
      </div>
    </Link>
  );
}
