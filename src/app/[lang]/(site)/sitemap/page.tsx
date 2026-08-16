import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale } from "@/i18n/request";
import { getNavLinks } from "@/lib/nav-link";
import {
  egpNoticeUrl,
  egpUrl,
  itaDocUrl,
  navUrl,
  newsItemUrl,
  policyUrl,
  siteUrl,
} from "@/lib/nav-url";
import { buildMetadata } from "@/lib/seo";
import {
  getNews,
  getProcurementNotices,
  getRecentDocuments,
} from "@/lib/data-service";
import { itaCodeSlug } from "@/lib/categories";
import { getLocalizedText } from "@/lib/i18n-utils";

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
  const [dict, lang, recentDocuments, news, notices] = await Promise.all([
    getDictionary(),
    getLocale(),
    getRecentDocuments(6),
    getNews(),
    getProcurementNotices(),
  ]);
  const mainLinks = getNavLinks(lang, dict);

  return (
    <>
      <PageHeader
          crumbs={[
            { label: dict.nav.home, href: navUrl("home", lang) },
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
                <h2 className="font-heading text-sm font-semibold tracking-wide text-gold-foreground dark:text-gold uppercase">
                  {dict.sitemap.main}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {/* Dropdown children (the ITA submenu) are flattened in
                      place of their parent — the ITA parent shares its href
                      with the first child (/ita-portal), so listing both
                      would duplicate the URL (and the React key). Same
                      flattening as the footer. */}
                  {mainLinks
                    .flatMap((link) =>
                      link.children?.length ? link.children : [link],
                    )
                    .map((link) => (
                      <SitemapLink
                        key={link.href}
                        href={link.href}
                        label={link.label}
                      />
                    ))}
                  <SitemapLink
                    href={siteUrl("/notifications", lang)}
                    label={dict.footer.notifications}
                  />
                </ul>
              </div>

              <div>
                <h2 className="font-heading text-sm font-semibold tracking-wide text-gold-foreground dark:text-gold uppercase">
                  {dict.sitemap.documents}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  <SitemapLink
                    href={navUrl("ita", lang)}
                    label={`${dict.nav.itaDocuments} (O1–O41)`}
                  />
                  <SitemapLink
                    href={navUrl("itaPortal", lang)}
                    label={dict.nav.itaPortal}
                  />
                  {recentDocuments.map((doc) => (
                    <SitemapLink
                      key={doc.id}
                      href={itaDocUrl(lang, itaCodeSlug(doc.itaCode))}
                      label={`${doc.itaCode} — ${getLocalizedText(doc.title, lang)}`}
                    />
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-heading text-sm font-semibold tracking-wide text-gold-foreground dark:text-gold uppercase">
                  {dict.sitemap.news}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  <SitemapLink href={navUrl("gallery", lang)} label={dict.gallery.title} />
                  {news.map((item) => (
                    <SitemapLink
                      key={item.id}
                      href={newsItemUrl(lang, item.id)}
                      label={getLocalizedText(item.title, lang)}
                    />
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-heading text-sm font-semibold tracking-wide text-gold-foreground dark:text-gold uppercase">
                  {dict.sitemap.legal}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  <SitemapLink
                    href={policyUrl(lang, "privacy")}
                    label={dict.footer.privacy}
                  />
                  <SitemapLink
                    href={policyUrl(lang, "terms")}
                    label={dict.footer.terms}
                  />
                  <SitemapLink
                    href={policyUrl(lang, "cookies")}
                    label={dict.footer.cookies}
                  />
                </ul>
              </div>
            </div>

            {/* e-GP procurement announcements */}
            <div className="mt-12 border-t border-border pt-8">
              <h2 className="font-heading text-sm font-semibold tracking-wide text-gold-foreground dark:text-gold uppercase">
                {dict.sitemap.egp}
              </h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                <SitemapLink href={egpUrl(lang)} label={dict.egp.title} />
                {notices.map((notice) => (
                  <SitemapLink
                    key={notice.id}
                    href={egpNoticeUrl(lang, notice.id)}
                    label={`${getLocalizedText(notice.refNo, lang)} — ${getLocalizedText(notice.title, lang)}`}
                  />
                ))}
              </ul>
            </div>
          </div>
        </section>
    </>
  );
}
