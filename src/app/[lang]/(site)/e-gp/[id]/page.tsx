import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Download,
  FileText,
  Landmark,
  Scale,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { getDictionary, getLocale, type Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import { buildMetadata } from "@/lib/seo";
import { getLocalizedText } from "@/lib/i18n-utils";
import {
  getProcurementNoticeById,
  getProcurementNotices,
  getRelatedProcurementNotices,
} from "@/lib/data-service";
import { egpNoticeUrl, egpUrl, navUrl } from "@/lib/nav-url";
import { formatDate } from "@/lib/format";
import type { ProcurementNotice } from "@/types/open-ita";

export async function generateStaticParams() {
  const notices = await getProcurementNotices();
  return notices.map((notice) => ({ id: notice.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const [{ id }, lang] = await Promise.all([params, getLocale()]);
  const notice = await getProcurementNoticeById(id);
  if (!notice) return {};
  return buildMetadata({
    lang,
    path: `/e-gp/${notice.id}`,
    title: getLocalizedText(notice.title, lang),
    description: getLocalizedText(notice.description, lang).split("\n\n")[0],
  });
}

/** e-GP notice detail page — full announcement details, meta sidebar and other notices. */
export default async function EGPNoticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, dict, lang] = await Promise.all([
    params,
    getDictionary(),
    getLocale(),
  ]);
  const notice = await getProcurementNoticeById(id);
  if (!notice) notFound();
  const related = await getRelatedProcurementNotices(notice);

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.egp.title, href: egpUrl(lang) },            { label: getLocalizedText(notice.title, lang) },
        ]}
        eyebrow={dict.egp.eyebrow}
        title={getLocalizedText(notice.title, lang)}
        subtitle={getLocalizedText(notice.refNo, lang)}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <Link
            href={egpUrl(lang)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {dict.egp.back}
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_20rem]">
            {/* Notice details */}
            <div className="min-w-0">
              <section>
                <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
                  <span
                    aria-hidden
                    className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"
                  >
                    <FileText className="size-4" />
                  </span>
                  {dict.egp.details}
                </h2>
                <div className="mt-4 space-y-4">
                  {getLocalizedText(notice.description, lang)
                    .split("\n\n")
                    .map((paragraph, index) => (
                      <p
                        key={index}
                        className="text-base leading-relaxed text-muted-foreground"
                      >
                        {paragraph}
                      </p>
                    ))}
                </div>
              </section>
            </div>

            {/* Sidebar */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-gold-foreground dark:text-gold uppercase">
                  <Scale className="size-4" aria-hidden />
                  {getLocalizedText(notice.refNo, lang)}
                </p>
                <dl className="mt-5 space-y-4">
                  <MetaRow
                    icon={Landmark}
                    label={dict.egp.department}
                    value={getLocalizedText(notice.department, lang)}
                  />
                  <MetaRow
                    icon={Wallet}
                    label={dict.egp.budget}
                    value={getLocalizedText(notice.budget, lang)}
                  />
                  <MetaRow
                    icon={Calendar}
                    label={dict.egp.published}
                    value={formatDate(notice.publishDate, lang)}
                  />
                  <MetaRow
                    icon={Clock}
                    label={dict.egp.deadline}
                    value={
                      notice.deadline
                        ? formatDate(notice.deadline, lang)
                        : dict.egp.noDeadline
                    }
                  />
                  <MetaRow
                    icon={FileText}
                    label={dict.egp.method}
                    value={getLocalizedText(notice.method, lang)}
                  />
                </dl>

                <div className="mt-6 border-t border-border pt-5">
                  <a
                    href={notice.fileUrl}
                    download
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <Download className="size-4" aria-hidden />
                    {dict.egp.download}
                    <span className="font-normal opacity-80">
                      ({notice.fileSize})
                    </span>
                  </a>
                </div>
              </div>
            </aside>
          </div>

          {/* Other notices */}
          {related.length > 0 && (
            <section className="mt-16 border-t border-border pt-12">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                {dict.egp.other}
              </h2>
              <ul className="mt-6 divide-y divide-border/70 overflow-hidden rounded-2xl border border-border bg-card">
                {related.map((item) => (
                  <NoticeRow key={item.id} notice={item} dict={dict} lang={lang} />
                ))}
              </ul>
            </section>
          )}
        </div>
      </section>
    </>
  );
}

function MetaRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm font-medium break-words text-foreground">
          {value}
        </dd>
      </div>
    </div>
  );
}

function NoticeRow({
  notice,
  dict,
  lang,
}: {
  notice: ProcurementNotice;
  dict: Dictionary;
  lang: Locale;
}) {
  return (
    <li>
      <Link
        href={egpNoticeUrl(lang, notice.id)}
        className="flex flex-col gap-2 p-5 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            {getLocalizedText(notice.refNo, lang)}
          </p>
          <p className="mt-1 font-medium leading-snug text-foreground">
            {getLocalizedText(notice.title, lang)}
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3" aria-hidden />
              {formatDate(notice.publishDate, lang)}
            </span>
            {notice.deadline && (
              <span className="inline-flex items-center gap-1 font-medium text-gold-foreground dark:text-gold">
                <Clock className="size-3" aria-hidden />
                {dict.egp.deadline}: {formatDate(notice.deadline, lang)}
              </span>
            )}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
          {dict.egp.viewDetail}
          <ArrowRight className="size-4" aria-hidden />
        </span>
      </Link>
    </li>
  );
}
