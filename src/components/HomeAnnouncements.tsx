import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Clock,
  Download,
  FileDown,
  Scale,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { egpNoticeUrl, egpUrl, navUrl, newsItemUrl } from "@/lib/nav-url";
import type { JobOpening, ProcurementNotice } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Homepage Main Content band (Gov Web 3.0 homepage architecture): public
 * procurement announcements under the e-GP system and current job openings,
 * each in its own panel. Rows follow the ITA-document row conventions
 * (download action on the right, dates + sizes in muted meta rows).
 * Job announcements are NewsItems under the ประชาสัมพันธ์ category —
 * `jobsViewAllHref` points to that filtered news list.
 */
export function HomeAnnouncements({
  dict,
  lang,
  notices,
  jobs,
  jobsViewAllHref,
}: {
  dict: Dictionary;
  lang: Locale;
  notices: ProcurementNotice[];
  jobs: JobOpening[];
  jobsViewAllHref?: string;
}) {
  return (
    <section id="announcements" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
            {dict.notices.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.notices.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {dict.notices.subtitle}
          </p>
        </div>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
          {/* e-GP procurement announcements */}
          <PanelShell
            icon={Scale}
            title={dict.notices.egp.title}
            action={
              <Link
                href={egpUrl(lang)}
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80"
              >
                {dict.notices.egp.viewAll}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          >
            {notices.map((notice) => (
              <li
                key={notice.id}
                className="flex flex-col gap-3 p-5 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    {getLocalizedText(notice.refNo, lang)}
                  </p>
                  <h4 className="mt-1 font-medium leading-snug">
                    <Link
                      href={egpNoticeUrl(lang, notice.id)}
                      className="rounded-lg text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      {getLocalizedText(notice.title, lang)}
                    </Link>
                  </h4>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3" aria-hidden />
                      <span className="sr-only">
                        {dict.notices.egp.published}:{" "}
                      </span>
                      {formatDate(notice.publishDate, lang)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileDown className="size-3" aria-hidden />
                      {notice.fileSize}
                    </span>
                    {notice.deadline && (
                      <span className="inline-flex items-center gap-1 font-medium text-gold-foreground dark:text-gold">
                        <Clock className="size-3" aria-hidden />
                        {dict.notices.egp.deadline}:{" "}
                        {formatDate(notice.deadline, lang)}
                      </span>
                    )}
                  </p>
                </div>
                <a
                  href={notice.fileUrl}
                  download
                  className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto"
                >
                  <Download className="size-3.5" aria-hidden />
                  {dict.notices.egp.download}
                </a>
              </li>
            ))}
          </PanelShell>

          {/* Job openings */}
          <PanelShell
            icon={Briefcase}
            title={dict.notices.jobs.title}
            action={
              <Link
                href={jobsViewAllHref ?? navUrl("news", lang)}
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80"
              >
                {dict.notices.jobs.viewAll}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          >
            {jobs.map((job) => (
              <li
                key={job.id}
                className="flex flex-col gap-2.5 p-5 transition-colors hover:bg-muted/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="min-w-0 font-medium leading-snug text-foreground">
                    <Link
                      href={newsItemUrl(lang, job.id)}
                      className="rounded-lg text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      {getLocalizedText(job.title, lang)}
                    </Link>
                  </h4>
                  <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-primary">
                    {getLocalizedText(job.type, lang)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {dict.notices.jobs.department}: {getLocalizedText(job.department, lang)}
                </p>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3" aria-hidden />
                    <span className="sr-only">
                      {dict.notices.jobs.published}:{" "}
                    </span>
                    {formatDate(job.publishDate, lang)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-gold-foreground dark:text-gold">
                    <Clock className="size-3" aria-hidden />
                    {dict.notices.jobs.applyBy}:{" "}
                    {formatDate(job.deadline, lang)}
                  </span>
                </p>
                {job.fileUrl && (
                  <a
                    href={job.fileUrl}
                    download
                    className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto"
                  >
                    <Download className="size-4" aria-hidden />
                    {dict.notices.jobs.download}
                  </a>
                )}
              </li>
            ))}
          </PanelShell>
        </div>
      </div>
    </section>
  );
}

function PanelShell({
  icon: Icon,
  title,
  action,
  children,
}: {
  icon: LucideIcon;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-muted/30 px-5 py-4">
        <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground sm:text-lg">
          <Icon className="size-5 shrink-0 text-primary" aria-hidden />
          {title}
        </h3>
        {action}
      </div>
      <ul className="divide-y divide-border/70">{children}</ul>
    </div>
  );
}
