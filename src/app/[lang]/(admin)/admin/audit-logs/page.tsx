import type { Metadata } from "next";
import Link from "next/link";
import { FileDown, FilterX, ScrollText } from "lucide-react";

import { AuditLogTable } from "@/components/admin/AuditLogTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getDictionary, getLocale } from "@/i18n/request";
import { getAuditLogs } from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/audit-logs",
    title: dict.admin.auditLogs.title,
    description: dict.admin.auditLogs.subtitle,
  });
}

const PAGE_SIZE = 25;

/**
 * Admin audit trail — `/admin/audit-logs`. Filters and paginates the unified
 * `sys_audit_logs` table server-side via URL search params (module / action /
 * free-text on actor + entity / from–to date range), so every filter state is
 * shareable and bookmarkable. Guarded by the admin layout — admin session
 * required.
 */
export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{
    module?: string;
    action?: string;
    q?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}) {
  const [dict, lang, params] = await Promise.all([
    getDictionary(),
    getLocale(),
    searchParams,
  ]);
  const t = dict.admin.auditLogs;

  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const data = await getAuditLogs({
    module: params.module || undefined,
    action: params.action || undefined,
    query: params.q?.trim() || undefined,
    from: params.from || undefined,
    to: params.to || undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  const activeFilters =
    Boolean(params.module) ||
    Boolean(params.action) ||
    Boolean(params.q?.trim()) ||
    Boolean(params.from) ||
    Boolean(params.to);
  const base = `/${lang}/admin/audit-logs`;

  /** Local `YYYY-MM-DD` for the date filters / quick ranges. */
  const localDateStr = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };
  const daysAgo = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return localDateStr(d);
  };
  const todayStr = localDateStr(new Date());
  const quickRanges = [
    { key: "today", label: t.quickToday, from: todayStr, to: todayStr },
    { key: "7d", label: t.quick7Days, from: daysAgo(6), to: todayStr },
    { key: "30d", label: t.quick30Days, from: daysAgo(29), to: todayStr },
  ];

  /** Query string for the current filters, optionally overriding from/to. */
  const filterQs = (overrides: { from?: string; to?: string } = {}) => {
    const url = new URLSearchParams();
    if (params.module) url.set("module", params.module);
    if (params.action) url.set("action", params.action);
    if (params.q?.trim()) url.set("q", params.q.trim());
    if (overrides.from) url.set("from", overrides.from);
    else if (params.from) url.set("from", params.from);
    if (overrides.to) url.set("to", overrides.to);
    else if (params.to) url.set("to", params.to);
    return url.toString();
  };

  const paginate = (targetPage: number) => {
    const qs = filterQs();
    if (targetPage > 1) {
      const url = new URLSearchParams(qs);
      url.set("page", String(targetPage));
      return `${base}?${url.toString()}`;
    }
    return `${base}${qs ? `?${qs}` : ""}`;
  };

  // Export URLs carry the same filters (CSV → API route, PDF → printable page).
  const exportQs = filterQs();
  const csvHref = `/api/admin/audit-logs/export?lang=${lang}${exportQs ? `&${exportQs}` : ""}`;
  const pdfHref = `${base}/export${exportQs ? `?${exportQs}` : ""}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.title}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <p className="shrink-0 text-sm text-muted-foreground">
          {t.totalLabel.replace("{count}", String(data.total))}
        </p>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      {/* Filter bar (GET form — state lives in the URL) */}
      <form
        method="GET"
        action={base}
        className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="audit-module" className="text-xs font-medium text-muted-foreground">
            {t.moduleLabel}
          </label>
          <select
            id="audit-module"
            name="module"
            defaultValue={params.module ?? ""}
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">{t.allModules}</option>
            {data.modules.map((module) => (
              <option key={module} value={module}>
                {module}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="audit-action" className="text-xs font-medium text-muted-foreground">
            {t.actionLabel}
          </label>
          <select
            id="audit-action"
            name="action"
            defaultValue={params.action ?? ""}
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">{t.allActions}</option>
            {data.actions.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="audit-q" className="text-xs font-medium text-muted-foreground">
            {t.searchLabel}
          </label>
          <Input
            id="audit-q"
            name="q"
            type="search"
            defaultValue={params.q ?? ""}
            placeholder={t.searchPlaceholder}
            className="h-9"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="audit-from" className="text-xs font-medium text-muted-foreground">
            {t.fromLabel}
          </label>
          <Input
            id="audit-from"
            name="from"
            type="date"
            defaultValue={params.from ?? ""}
            className="h-9"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="audit-to" className="text-xs font-medium text-muted-foreground">
            {t.toLabel}
          </label>
          <Input
            id="audit-to"
            name="to"
            type="date"
            defaultValue={params.to ?? ""}
            className="h-9"
          />
        </div>

        {/* Quick date ranges — above the date pickers (set from/to, keep the
            rest of the filters) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2 lg:col-span-6">
          {quickRanges.map((range) => {
            const isActive =
              params.from === range.from && params.to === range.to;
            return (
              <Link
                key={range.key}
                href={`${base}?${filterQs({
                  from: range.from,
                  to: range.to,
                })}`}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "border-gold/50 bg-gold/10 text-gold-foreground dark:text-gold"
                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                {range.label}
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-6">
          <Button type="submit" size="sm">
            {t.applyLabel}
          </Button>
          {activeFilters && (
            <Button asChild variant="ghost" size="sm">
              <Link href={base}>
                <FilterX aria-hidden />
                {t.clearLabel}
              </Link>
            </Button>
          )}
          <span className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden />
          {/* Export the current filter result (audit evidence) */}
          <Button asChild variant="outline" size="sm">
            <a href={csvHref} download title={t.exportLabel}>
              <FileDown aria-hidden />
              {t.exportCsv}
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={pdfHref} title={t.exportLabel}>
              <FileDown aria-hidden />
              {t.exportPdf}
            </Link>
          </Button>
        </div>
      </form>

      {/* Results */}
      <div className="mt-6">
        {data.rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <ScrollText className="mx-auto size-8 text-muted-foreground/60" aria-hidden />
            <p className="mt-3 text-sm text-muted-foreground">{t.noResults}</p>
          </div>
        ) : (
          <>
            <AuditLogTable rows={data.rows} dict={dict} lang={lang} />
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                {t.pageInfo
                  .replace("{page}", String(data.page))
                  .replace("{total}", String(data.totalPages))}
              </p>
              <div className="flex items-center gap-2">
                {data.page > 1 && (
                  <Button asChild variant="outline" size="sm">
                    <Link href={paginate(data.page - 1)}>{t.prevPage}</Link>
                  </Button>
                )}
                {data.page < data.totalPages && (
                  <Button asChild variant="outline" size="sm">
                    <Link href={paginate(data.page + 1)}>{t.nextPage}</Link>
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
