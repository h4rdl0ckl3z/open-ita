import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale } from "@/i18n/request";
import { getNavLinks } from "@/lib/nav";
import { buildMetadata } from "@/lib/seo";
import { getNews, getRecentDocuments } from "@/lib/data-service";
import { itaCodeSlug } from "@/lib/categories";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "/sitemap",
    title: dict.sitemap.title,
    description: dict.sitemap.subtitle,
  });
}

function SitemapLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link
        href={href}
        className="inline-flex max-w-full items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ChevronRight className="size-3.5 shrink-0 text-gold" aria-hidden />
        <span className="truncate">{label}</span>
      </Link>
    </li>
  );
}

export default async function SitemapPage() {
  const [dict, lang, recentDocuments, news] = await Promise.all([
    getDictionary(),
    getLocale(),
    getRecentDocuments(6),
    getNews(),
  ]);
  const mainLinks = getNavLinks(lang, dict);

  return (
    <>
      <DemoBanner dict={dict} />
      <Header dict={dict} lang={lang} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[
            { label: dict.nav.home, href: `/${lang}#top` },
            { label: dict.footer.sitemap },
          ]}
          eyebrow={dict.sitemap.eyebrow}
          title={dict.sitemap.title}
          subtitle={dict.sitemap.subtitle}
        />

        <section className="bg-background">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
            <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <h2 className="font-heading text-sm font-semibold tracking-wide text-gold-foreground uppercase">
                  {dict.sitemap.main}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {mainLinks.map((link) => (
                    <SitemapLink
                      key={link.href}
                      href={link.href}
                      label={link.label}
                    />
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-heading text-sm font-semibold tracking-wide text-gold-foreground uppercase">
                  {dict.sitemap.documents}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  <SitemapLink
                    href={`/${lang}/ita`}
                    label={`${dict.nav.ita} (O1–O41)`}
                  />
                  {recentDocuments.map((doc) => (
                    <SitemapLink
                      key={doc.id}
                      href={`/${lang}/ita/${itaCodeSlug(doc.itaCode)}`}
                      label={`${doc.itaCode} — ${doc.title[lang]}`}
                    />
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-heading text-sm font-semibold tracking-wide text-gold-foreground uppercase">
                  {dict.sitemap.news}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {news.map((item) => (
                    <SitemapLink
                      key={item.id}
                      href={`/${lang}/news/${item.id}`}
                      label={item.title[lang]}
                    />
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-heading text-sm font-semibold tracking-wide text-gold-foreground uppercase">
                  {dict.sitemap.legal}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  <SitemapLink href={`/${lang}/privacy`} label={dict.footer.privacy} />
                  <SitemapLink href={`/${lang}/terms`} label={dict.footer.terms} />
                  <SitemapLink href={`/${lang}/cookies`} label={dict.footer.cookies} />
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer dict={dict} lang={lang} />
    </>
  );
}
