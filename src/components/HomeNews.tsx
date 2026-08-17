"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarDays,
  Clock,
  Download,
  Megaphone,
  Scale,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NewsCover } from "@/components/news/NewsCover";
import { formatDate } from "@/lib/format";
import { getLocalizedText } from "@/lib/i18n-utils";
import { getLocalizedMedia } from "@/lib/news-media";
import { egpNoticeUrl, egpUrl, navUrl, newsItemUrl } from "@/lib/nav-url";
import { cn } from "@/lib/utils";
import type { JobOpening, NewsItem, ProcurementNotice } from "@/types/open-ita";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

type TabKey = "all" | "announcements" | "procurement" | "jobs";

const TAB_KEYS: TabKey[] = ["all", "announcements", "procurement", "jobs"];

type FeedItem =
  | { kind: "news"; item: NewsItem }
  | { kind: "notice"; item: ProcurementNotice }
  | { kind: "job"; item: JobOpening };

const KIND_ICONS: Record<FeedItem["kind"], LucideIcon> = {
  news: Megaphone,
  notice: Scale,
  job: Briefcase,
};

/**
 * Homepage Main Content — "Latest updates" (Gov Web 3.0 homepage
 * architecture). A tabbed feed that unifies public announcements
 * (NewsItems), e-GP procurement notices and job openings in one place.
 * Tabs are client-side conveniences (aria-pressed chips, matching the ITA
 * dashboard pattern); every item still links to its canonical server page.
 */
export function HomeNews({
  dict,
  lang,
  news,
  notices,
  jobs,
  jobsViewAllHref,
}: {
  dict: Dictionary;
  lang: Locale;
  news: NewsItem[];
  notices: ProcurementNotice[];
  jobs: JobOpening[];
  jobsViewAllHref?: string;
}) {
  const [tab, setTab] = useState<TabKey>("all");

  const announcements = news.filter((item) => !item.jobMeta);

  // "All" — a single chronological feed of news, notices and jobs.
  const feed: FeedItem[] = [
    ...news.map((item) => ({ kind: "news" as const, item })),
    ...notices.map((item) => ({ kind: "notice" as const, item })),
    ...jobs.map((item) => ({ kind: "job" as const, item })),
  ]
    .sort((a, b) => b.item.publishDate.localeCompare(a.item.publishDate))
    .slice(0, 6);

  const items: FeedItem[] =
    tab === "all"
      ? feed
      : tab === "announcements"
        ? announcements.map((item) => ({ kind: "news" as const, item }))
        : tab === "procurement"
          ? notices.map((item) => ({ kind: "notice" as const, item }))
          : jobs.map((item) => ({ kind: "job" as const, item }));

  const tabLabel: Record<TabKey, string> = {
    all: dict.homeNews.tabs.all,
    announcements: dict.homeNews.tabs.announcements,
    procurement: dict.homeNews.tabs.procurement,
    jobs: dict.homeNews.tabs.jobs,
  };

  const viewAll: Record<TabKey, { label: string; href: string }> = {
    all: { label: dict.homeNews.viewAll, href: navUrl("news", lang) },
    announcements: { label: dict.homeNews.viewAll, href: navUrl("news", lang) },
    procurement: { label: dict.notices.egp.viewAll, href: egpUrl(lang) },
    jobs: {
      label: dict.notices.jobs.viewAll,
      href: jobsViewAllHref ?? navUrl("news", lang),
    },
  };

  return (
    <section id="news" className="scroll-mt-28 border-y border-border/70 bg-muted/50">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
              {dict.homeNews.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.homeNews.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.homeNews.subtitle}
            </p>
          </div>
          <Button asChild variant="ghost" className="w-fit shrink-0 text-primary">
            <Link href={navUrl("news", lang)}>
              {dict.homeNews.viewAll}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        </div>

        {/* Tab chips — client-side filter of the same feed */}
        <div
          role="group"
          aria-label={dict.homeNews.eyebrow}
          className="no-scrollbar -mx-4 mt-8 flex items-center gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        >
          {TAB_KEYS.map((value) => {
            const active = tab === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setTab(value)}
                aria-pressed={active}
                className={cn(
                  "h-9 shrink-0 cursor-pointer rounded-full px-4 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1 focus-visible:outline-none",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {tabLabel[value]}
              </button>
            );
          })}
        </div>

        {items.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 text-center">
            <p className="text-sm font-medium text-foreground">
              {dict.homeNews.empty}
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard
                key={`${item.kind}-${item.item.id}`}
                item={item}
                dict={dict}
                lang={lang}
              />
            ))}
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <Link
            href={viewAll[tab].href}
            className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {viewAll[tab].label}
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Unified card for news / e-GP notice / job — same visual shell per item. */
function ItemCard({
  item,
  dict,
  lang,
}: {
  item: FeedItem;
  dict: Dictionary;
  lang: Locale;
}) {
  const Icon = KIND_ICONS[item.kind];

  if (item.kind === "news") {
    const newsItem = item.item;
    return (
      <Shell
        badge={getLocalizedText(newsItem.category, lang)}
        icon={Icon}
        date={formatDate(newsItem.publishDate, lang)}
        href={newsItemUrl(lang, newsItem.id)}
        title={getLocalizedText(newsItem.title, lang)}
        readMore={dict.homeNews.readMore}
        image={getLocalizedMedia(newsItem.media, lang).coverImage}
        meta={
          <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
            {getLocalizedText(newsItem.excerpt, lang)}
          </p>
        }
      />
    );
  }

  if (item.kind === "notice") {
    const notice = item.item;
    return (
      <Shell
        badge={dict.homeNews.tabs.procurement}
        icon={Icon}
        date={formatDate(notice.publishDate, lang)}
        href={egpNoticeUrl(lang, notice.id)}
        title={getLocalizedText(notice.title, lang)}
        readMore={dict.homeNews.readMore}
        download={{ href: notice.fileUrl, label: dict.notices.egp.download }}
        meta={
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Wallet className="size-3.5 shrink-0 text-gold" aria-hidden />
              <span className="truncate">{getLocalizedText(notice.budget, lang)}</span>
            </span>
            {notice.deadline && (
              <span className="inline-flex items-center gap-1.5 font-medium text-gold-foreground dark:text-gold">
                <Clock className="size-3.5 shrink-0" aria-hidden />
                {dict.notices.egp.deadline}: {formatDate(notice.deadline, lang)}
              </span>
            )}
          </p>
        }
      />
    );
  }

  const job = item.item;
  return (
    <Shell
      badge={dict.homeNews.tabs.jobs}
      icon={Icon}
      date={formatDate(job.publishDate, lang)}
      href={newsItemUrl(lang, job.id)}
      title={getLocalizedText(job.title, lang)}
      readMore={dict.homeNews.readMore}
      download={
        job.fileUrl
          ? { href: job.fileUrl, label: dict.notices.jobs.download }
          : undefined
      }
      meta={
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Building2 className="size-3.5 shrink-0 text-gold" aria-hidden />
            <span className="truncate">{getLocalizedText(job.department, lang)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-gold-foreground dark:text-gold">
            <Clock className="size-3.5 shrink-0" aria-hidden />
            {dict.notices.jobs.applyBy}: {formatDate(job.deadline, lang)}
          </span>
        </p>
      }
    />
  );
}

function Shell({
  badge,
  icon: Icon,
  date,
  href,
  title,
  readMore,
  meta,
  download,
  image,
}: {
  badge: string;
  icon: LucideIcon;
  date: string;
  href: string;
  title: string;
  readMore: string;
  meta: ReactNode;
  download?: { href: string; label: string };
  /** Optional cover thumbnail rendered full-bleed at the top of the card. */
  image?: string;
}) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold to-primary transition-transform duration-300 group-hover:scale-x-100"
      />
      {/* Always-rendered 3:2 cover — real photo or branded placeholder, so
          the mixed news/notice/job feed keeps equal card heights. Inset with
          rounded corners so it reads as a compact thumbnail on the tighter
          grid (not a full-bleed banner). */}
      <NewsCover
        src={image}
        alt={title}
        icon={Icon}
        className="mb-4 rounded-xl"
      />
      <div className="flex items-center justify-between gap-3">
        <Badge variant="secondary" className="max-w-full gap-1 rounded-full">
          <Icon className="size-3 shrink-0 text-primary" aria-hidden />
          <span className="truncate">{badge}</span>
        </Badge>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <CalendarDays className="size-3.5" aria-hidden />
          {date}
        </span>
      </div>
      <h3 className="mt-3 font-heading text-base leading-snug font-semibold text-foreground">
        <Link
          href={href}
          className="rounded-lg transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {title}
        </Link>
      </h3>
      <div className="mt-2 flex-1">{meta}</div>
      <div className="mt-4 flex flex-col-reverse items-stretch gap-2 border-t border-border/70 pt-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <Link
          href={href}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full bg-primary/10 px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto"
        >
          {readMore}
          <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
        </Link>
        {download && (
          <a
            href={download.href}
            download
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Download className="size-3.5" aria-hidden />
            {download.label}
          </a>
        )}
      </div>
    </article>
  );
}
