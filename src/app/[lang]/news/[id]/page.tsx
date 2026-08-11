import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageHeader } from "@/components/PageHeader";
import { RelatedDocRow } from "@/components/RelatedDocRow";
import { getDictionary, getLocale, type Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import {
  getNews,
  getNewsById,
  getRelatedDocumentsForNews,
  getRelatedNews,
} from "@/lib/data-service";
import { buildMetadata, newsArticleJsonLd } from "@/lib/seo";
import { formatDate } from "@/lib/format";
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
    title: item.title[lang],
    description: item.excerpt[lang],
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
  const paragraphs = item.body[lang].split("\n\n");

  return (
    <>
      <DemoBanner dict={dict} />
      <Header dict={dict} lang={lang} />
      <Script
        id="news-article-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            newsArticleJsonLd(lang, item.id, {
              headline: item.title[lang],
              description: item.excerpt[lang],
              datePublished: item.publishDate,
              category: item.category[lang],
            }),
          ),
        }}
      />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[
            { label: dict.nav.home, href: `/${lang}#top` },
            { label: dict.nav.news, href: `/${lang}/news` },
            { label: item.title[lang] },
          ]}
          eyebrow={dict.newsDetail.eyebrow}
          title={item.title[lang]}
          subtitle={`${item.category[lang]} · ${formatDate(item.publishDate, lang)}`}
        />

        <section className="bg-background">
          <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:py-16">
            <Link
              href={`/${lang}/news`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {dict.newsDetail.back}
            </Link>

            <article className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border pb-6">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    {dict.newsDetail.category}:
                  </span>
                  <Badge variant="secondary">{item.category[lang]}</Badge>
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
      </main>
      <Footer dict={dict} lang={lang} />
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
      href={`/${lang}/news/${item.id}`}
      className="group flex flex-col rounded-xl border border-border bg-card p-5 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:border-primary/30 hover:shadow-md"
    >
      <div className="flex items-center gap-2">
        <Badge variant="secondary">{item.category[lang]}</Badge>
        <span className="text-xs text-muted-foreground">
          {formatDate(item.publishDate, lang)}
        </span>
      </div>
      <p className="mt-3 flex-1 text-sm leading-snug font-medium text-foreground transition-colors group-hover:text-primary">
        {item.title[lang]}
      </p>
      <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
        {dict.news.readMore}
        <ChevronRight
          className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
          aria-hidden
        />
      </span>
    </Link>
  );
}
