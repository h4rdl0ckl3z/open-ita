import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Activity,
  BookOpenText,
  FolderOpen,
  LayoutTemplate,
  Network,
  Newspaper,
  Palette,
  Settings2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { ItaScoreTrendChart } from "@/components/ita/ItaScoreTrendChart";
import { ItaTrendExportButtons } from "@/components/ita/ItaTrendExportButtons";
import { getDictionary, getLocale } from "@/i18n/request";
import {
  getAdminDashboardStats,
  getItaScoreTrend,
} from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin",
    title: dict.admin.dashboard.title,
    description: dict.admin.dashboard.subtitle,
  });
}

/**
 * Admin dashboard — landing page for the guarded `/admin` section. Shows
 * live aggregates from the real tables (pages / e_services / ita_year /
 * theme_settings / approval_documents / sys_audit_logs) plus cards linking
 * to each management tool. Guarded by the admin layout
 * (src/app/[lang]/(admin)/admin/layout.tsx) — admin session required.
 */
export default async function AdminDashboardPage() {
  const [dict, lang, stats, trend] = await Promise.all([
    getDictionary(),
    getLocale(),
    getAdminDashboardStats(),
    getItaScoreTrend(),
  ]);
  const t = dict.admin.dashboard;
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");
  const df = new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const base = `/${lang}/admin`;

  const overview = [
    {
      href: `${base}/pages`,
      label: t.statPages,
      value: nf.format(stats.pages),
      icon: BookOpenText,
      accent: "bg-primary/10 text-primary",
    },
    {
      href: `${base}/eservices`,
      label: t.statEServices,
      value: nf.format(stats.eservices),
      sub: stats.eservicesInactive > 0 ? `${stats.eservicesInactive} ${t.statEServicesInactive}` : undefined,
      icon: LayoutTemplate,
      accent: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      href: `${base}/ita-years`,
      label: t.statItaYears,
      value: nf.format(stats.itaYears),
      sub: `${stats.itaTopics} ${t.statItaTopics}`,
      icon: FolderOpen,
      accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      href: `${base}/theme`,
      label: t.statThemes,
      value: nf.format(stats.themeSettings),
      sub:
        stats.themeSettingsActive > 0
          ? `${stats.themeSettingsActive} ${t.statThemesActive}`
          : undefined,
      icon: Palette,
      accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      href: `${base}/ita-years`,
      label: t.statApprovalDocs,
      value: nf.format(stats.approvalDocuments),
      sub:
        stats.approvalPending > 0
          ? `${stats.approvalPending} ${t.statApprovalPending}`
          : undefined,
      icon: ShieldCheck,
      accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
  ];

  const tools = [
    {
      href: `${base}/pages`,
      title: t.toolPages,
      desc: t.toolPagesDesc,
      icon: BookOpenText,
      accent: "bg-primary/10 text-primary",
    },
    {
      href: `${base}/ita-years`,
      title: t.toolItaYears,
      desc: t.toolItaYearsDesc,
      icon: FolderOpen,
      accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      href: `${base}/eservices`,
      title: t.toolEServices,
      desc: t.toolEServicesDesc,
      icon: LayoutTemplate,
      accent: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      href: `${base}/theme`,
      title: t.toolTheme,
      desc: t.toolThemeDesc,
      icon: Palette,
      accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      href: `${base}/settings`,
      title: t.toolSettings,
      desc: t.toolSettingsDesc,
      icon: Settings2,
      accent: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    },
    {
      href: `${base}/org-chart`,
      title: t.toolOrgChart,
      desc: t.toolOrgChartDesc,
      icon: Network,
      accent: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {t.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      {/* Overview stats */}
      <h2 className="mt-10 flex items-center gap-2 font-heading text-xl font-bold text-foreground">
        <Activity className="size-5 text-primary" aria-hidden />
        {t.overview}
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {overview.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          >
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-xl",
                card.accent,
              )}
            >
              <card.icon className="size-5" aria-hidden />
            </span>
            <span className="mt-4 block font-heading text-3xl font-bold tabular-nums text-foreground">
              {card.value}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">
              {card.label}
            </span>
            {card.sub ? (
              <span className="mt-0.5 block text-xs font-medium text-foreground/70">
                {card.sub}
              </span>
            ) : null}
          </Link>
        ))}
      </div>

      {/* ITA progress strip */}
      <div className="mt-4 grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:grid-cols-4">
        <div>
          <p className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {nf.format(stats.itaPublished)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.statItaPublished}
          </p>
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {nf.format(stats.itaPreparing)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.statItaPreparing}
          </p>
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums text-slate-500">
            {nf.format(stats.itaPending)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.statItaPending}
          </p>
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums text-primary">
            {stats.itaAvgScore === null
              ? "—"
              : `${nf.format(Math.round(stats.itaAvgScore))}/100`}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.statItaAvgScore}
          </p>
        </div>
      </div>

      {/* ITA score trend by year */}
      <h2 className="mt-10 flex items-center gap-2 font-heading text-xl font-bold text-foreground">
        <TrendingUp className="size-5 text-primary" aria-hidden />
        {t.trendTitle}
      </h2>
      <div className="mt-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-2xl text-sm text-muted-foreground">
            {t.trendSubtitle}
          </p>
          <ItaTrendExportButtons data={trend} dict={dict} lang={lang} />
        </div>
        <ItaScoreTrendChart data={trend} dict={dict} lang={lang} />
      </div>

      {/* Management tools */}
      <h2 className="mt-10 flex items-center gap-2 font-heading text-xl font-bold text-foreground">
        <Newspaper className="size-5 text-primary" aria-hidden />
        {t.tools}
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                tool.accent,
              )}
            >
              <tool.icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-foreground transition-colors group-hover:text-primary">
                {tool.title}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                {tool.desc}
              </span>
            </span>
            <ArrowRight
              className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary"
              aria-hidden
            />
          </Link>
        ))}
      </div>

      {/* Recent audit activity */}
      <h2 className="mt-10 flex items-center gap-2 font-heading text-xl font-bold text-foreground">
        <ShieldCheck className="size-5 text-primary" aria-hidden />
        {t.recentActivity}
      </h2>
      {stats.recentAudits.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
          <p className="text-sm text-muted-foreground">{t.noActivity}</p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {stats.recentAudits.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-4"
            >
              <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                {entry.module}
              </span>
              <span className="font-mono text-sm text-foreground">
                {entry.action}
              </span>
              <span className="ml-auto text-xs text-muted-foreground">
                {entry.actorUserId}
                {" · "}
                {df.format(entry.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
