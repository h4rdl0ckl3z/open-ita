import Link from "next/link";
import {
  ArrowRight,
  Download,
  FileText,
  FolderOpen,
  Gauge,
  Landmark,
  ListChecks,
  Scale,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { itaCodeSlug } from "@/lib/categories";
import { getOrgStats, getRecentDocuments } from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import { egpUrl, itaDocUrl, navUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Homepage "Open data hub" (Gov Web 3.0 homepage architecture — open data
 * emphasis). Left: an information center with direct links to the statutory
 * / ITA-aligned disclosure hubs. Right: a live overview of the
 * organization's disclosure performance (stat counts + latest documents).
 */
export async function OpenDataHub({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const [stats, recentDocs] = await Promise.all([
    getOrgStats(),
    getRecentDocuments(3),
  ]);

  const infoLinks: {
    icon: LucideIcon;
    href: string;
    title: string;
    desc: string;
  }[] = [
    {
      icon: FileText,
      href: navUrl("ita", lang),
      title: dict.opendata.links.ita.title,
      desc: dict.opendata.links.ita.desc,
    },
    {
      icon: Gauge,
      href: navUrl("itaPortal", lang),
      title: dict.opendata.links.portal.title,
      desc: dict.opendata.links.portal.desc,
    },
    {
      icon: FolderOpen,
      href: navUrl("itaReports", lang),
      title: dict.opendata.links.reports.title,
      desc: dict.opendata.links.reports.desc,
    },
    {
      icon: Scale,
      href: egpUrl(lang),
      title: dict.opendata.links.egp.title,
      desc: dict.opendata.links.egp.desc,
    },
  ];

  const statItems: {
    icon: LucideIcon;
    label: string;
    value: string;
    pct?: number;
  }[] = [
    {
      icon: ListChecks,
      label: dict.footer.stats.indicators,
      value: String(stats.indicatorsTotal),
      pct: 100,
    },
    {
      icon: FileText,
      label: dict.footer.stats.documents,
      value: String(stats.documentsTotal),
      pct: 100,
    },
    {
      icon: Download,
      label: dict.footer.stats.downloads,
      value: stats.downloadsTotal.toLocaleString(),
    },
    {
      icon: Gauge,
      label: dict.footer.stats.score,
      value: String(stats.transparencyScore),
      pct: Math.round(stats.transparencyScore),
    },
  ];

  return (
    <section id="opendata" className="scroll-mt-28 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground dark:text-gold uppercase">
              {dict.opendata.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {dict.opendata.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {dict.opendata.subtitle}
            </p>
          </div>
          <Button asChild variant="outline" className="w-full shrink-0 sm:w-fit">
            <Link href={navUrl("ita", lang)}>
              {dict.opendata.viewAll}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        </div>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
          {/* Information center — direct links to disclosure hubs */}
          <Panel
            icon={Landmark}
            title={dict.opendata.infoTitle}
            subtitle={dict.opendata.infoSubtitle}
          >
            <ul className="grid gap-3 sm:grid-cols-2">
              {infoLinks.map(({ icon: Icon, href, title, desc }) => (
                <li key={title}>
                  <Link
                    href={href}
                    className="group flex h-full flex-col rounded-xl border border-border/70 bg-muted/30 p-4 transition-colors hover:border-primary/30 hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span className="mb-3 inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-4.5" aria-hidden />
                    </span>
                    <p className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                      {title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {desc}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      {dict.opendata.viewAll}
                      <ArrowRight
                        className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>

          {/* Data & statistics — live disclosure overview */}
          <Panel
            icon={Gauge}
            title={dict.opendata.statsTitle}
            subtitle={dict.opendata.statsSubtitle}
          >
            <dl className="grid grid-cols-2 gap-3">
              {statItems.map(({ icon: Icon, label, value, pct }) => (
                <div
                  key={label}
                  className="rounded-xl border border-border/70 bg-muted/30 px-4 py-3.5"
                >
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Icon className="size-3.5 shrink-0 text-gold" aria-hidden />
                    {label}
                  </dt>
                  <dd className="mt-1.5 font-heading text-xl font-bold tabular-nums text-foreground sm:text-2xl">
                    {value}
                  </dd>
                  {pct !== undefined && (
                    <div
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={label}
                      className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted"
                    >
                      <div
                        className={cn(
                          "h-full rounded-full",
                          pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-gold" : "bg-amber-500",
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </dl>

            {/* Latest documents */}
            <div className="mt-5 divide-y divide-border/70">
              {recentDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <Badge
                    variant="outline"
                    className="shrink-0 rounded-md font-mono text-[11px]"
                  >
                    ITA {doc.itaCode}
                  </Badge>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={itaDocUrl(lang, itaCodeSlug(doc.itaCode))}
                      className="block truncate rounded text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      {getLocalizedText(doc.title, lang)}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span>
                        {dict.opendata.published}: {formatDate(doc.publishDate, lang)}
                      </span>
                      <span>{doc.fileSizeLabel}</span>
                    </p>
                  </div>
                  <a
                    href={doc.documentUrl}
                    download
                    aria-label={`${dict.opendata.download}: ${getLocalizedText(doc.title, lang)}`}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <Download className="size-4" aria-hidden />
                  </a>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );
}

function Panel({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex items-start gap-3 border-b border-border/70 bg-muted/30 px-5 py-4">
        <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4.5" aria-hidden />
        </span>
        <div>
          <h3 className="font-heading text-base font-semibold text-foreground sm:text-lg">
            {title}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}
