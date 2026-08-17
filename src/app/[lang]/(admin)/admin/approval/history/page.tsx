import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileDown, FilterX, History, Search, Send } from "lucide-react";

import { listECmsExportLogs } from "@/app/actions/approval";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/approval/history",
    title: dict.admin.approval.historyTitle,
    description: dict.admin.approval.historySubtitle,
  });
}

/**
 * e-CMS export/send history — `/admin/approval/history`. Every document sent
 * to the destination agency (via the e-CMS 2.0 adapter) is recorded in
 * `sys_audit_logs` with action `E_CMS_EXPORT`; this page lists them newest
 * first with the adapter used (mock / e-CMS), the e-CMS message id, the
 * document and the timestamp — the delivery record for e-Saraban governance.
 * Filters (free-text on number/title + from–to date range) run server-side
 * via URL search params, so each filter state is shareable and bookmarkable.
 */
const PAGE_SIZE = 25;

const STATUS_KEYS = ["draft", "pending", "approved", "rejected", "canceled"] as const;
const SPEED_KEYS = ["normal", "urgent", "very_urgent", "top_secret"] as const;

export default async function ApprovalHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    from?: string;
    to?: string;
    status?: string;
    speed?: string;
    page?: string;
  }>;
}) {
  const [dict, lang, params] = await Promise.all([
    getDictionary(),
    getLocale(),
    searchParams,
  ]);
  const t = dict.admin.approval;

  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const data = await listECmsExportLogs({
    q: params.q || undefined,
    from: params.from || undefined,
    to: params.to || undefined,
    status: params.status || undefined,
    speed: params.speed || undefined,
    page,
    pageSize: PAGE_SIZE,
  });
  const logs = data.rows;
  const totalPages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

  const activeFilters =
    Boolean(params.q?.trim()) ||
    Boolean(params.from) ||
    Boolean(params.to) ||
    Boolean(params.status) ||
    Boolean(params.speed);
  const base = `/${lang}/admin/approval/history`;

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
    if (params.q?.trim()) url.set("q", params.q.trim());
    if (params.status) url.set("status", params.status);
    if (params.speed) url.set("speed", params.speed);
    if (overrides.from) url.set("from", overrides.from);
    else if (params.from) url.set("from", params.from);
    if (overrides.to) url.set("to", overrides.to);
    else if (params.to) url.set("to", params.to);
    return url.toString();
  };

  const paginate = (targetPage: number) => {
    const qs = filterQs();
    if (targetPage <= 1) return `${base}${qs ? `?${qs}` : ""}`;
    const url = new URLSearchParams(qs);
    url.set("page", String(targetPage));
    return `${base}?${url.toString()}`;
  };

  // CSV export carries the same filters (delivery-record evidence).
  const exportQs = filterQs();
  const csvHref = `/api/admin/approval/history/export?lang=${lang}${exportQs ? `&${exportQs}` : ""}`;

  const df = new Intl.DateTimeFormat(lang === "en" ? "en-US" : "th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href={`/${lang}/admin/approval`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t.backAction}
      </Link>

      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {t.historyTitle}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t.historyTitle}
        </h1>
        <p className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
          <Send className="size-4" aria-hidden />
          {t.historyCountLabel.replace("{count}", String(data.total))}
        </p>
      </div>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.historySubtitle}
      </p>

      {/* Filter bar (GET form — state lives in the URL) */}
      <form
        method="GET"
        action={base}
        className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label
            htmlFor="history-q"
            className="text-xs font-medium text-muted-foreground"
          >
            {t.historySearchLabel}
          </label>
          <Input
            id="history-q"
            name="q"
            type="search"
            defaultValue={params.q ?? ""}
            placeholder={t.historySearchPlaceholder}
            className="h-9"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="history-status"
            className="text-xs font-medium text-muted-foreground"
          >
            {t.statusFilterLabel}
          </label>
          <select
            id="history-status"
            name="status"
            defaultValue={params.status ?? ""}
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">{t.statusAll}</option>
            {STATUS_KEYS.map((key) => (
              <option key={key} value={key}>
                {t.status[key]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="history-speed"
            className="text-xs font-medium text-muted-foreground"
          >
            {t.speedFilterLabel}
          </label>
          <select
            id="history-speed"
            name="speed"
            defaultValue={params.speed ?? ""}
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">{t.speedAll}</option>
            {SPEED_KEYS.map((key) => (
              <option key={key} value={key}>
                {t.speed[key]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="history-from"
            className="text-xs font-medium text-muted-foreground"
          >
            {t.fromLabel}
          </label>
          <Input
            id="history-from"
            name="from"
            type="date"
            defaultValue={params.from ?? ""}
            className="h-9"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="history-to"
            className="text-xs font-medium text-muted-foreground"
          >
            {t.toLabel}
          </label>
          <Input
            id="history-to"
            name="to"
            type="date"
            defaultValue={params.to ?? ""}
            className="h-9"
          />
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <Button type="submit" size="sm">
            <Search aria-hidden />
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
          <Button asChild variant="outline" size="sm">
            <a href={csvHref} download title={t.exportCsv}>
              <FileDown aria-hidden />
              {t.exportCsv}
            </a>
          </Button>
        </div>

        {/* Quick date ranges — above the date pickers (set from/to, keep the
            rest of the filters) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2 lg:col-span-5">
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
      </form>

      {/* Results */}
      <div className="mt-6">
        {logs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <History className="mx-auto size-8 text-muted-foreground/60" aria-hidden />
            <p className="mt-3 text-sm text-muted-foreground">
              {activeFilters ? t.noResults : t.historyEmpty}
            </p>
          </div>
        ) : (
          <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <th className="px-4 py-3">{t.historyTimeCol}</th>
                    <th className="px-4 py-3">{t.numberLabel}</th>
                    <th className="px-4 py-3">{t.titleLabel}</th>
                    <th className="px-4 py-3">{t.historyAdapterCol}</th>
                    <th className="px-4 py-3">{t.historyMessageCol}</th>
                    <th className="px-4 py-3">{t.historyActorCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-border last:border-0 hover:bg-muted/20"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                        {df.format(new Date(log.createdAt))}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                        {log.documentNumber ?? "—"}
                      </td>
                      <td className="max-w-[260px] px-4 py-3">
                        <p className="truncate text-muted-foreground">
                          {log.documentTitle
                            ? lang === "en"
                              ? log.documentTitle.en || log.documentTitle.th
                              : log.documentTitle.th
                            : "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={log.adapter === "e-cms" ? "default" : "outline"}>
                          {log.adapter ?? "—"}
                        </Badge>
                      </td>
                      <td className="max-w-[260px] px-4 py-3">
                        <p className="truncate font-mono text-xs text-muted-foreground">
                          {log.messageId ?? "—"}
                        </p>
                        {log.error && (
                          <p className="mt-0.5 text-xs font-medium text-destructive">
                            {log.error}
                          </p>
                        )}
                      </td>
                      <td className="max-w-[160px] px-4 py-3">
                        <p className="truncate text-xs text-muted-foreground">
                          {log.actorUserId}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {t.pageInfo
                .replace("{page}", String(data.page))
                .replace("{total}", String(totalPages))}
            </p>
            <div className="flex items-center gap-2">
              {data.page > 1 && (
                <Button asChild variant="outline" size="sm">
                  <Link href={paginate(data.page - 1)}>{t.prevPage}</Link>
                </Button>
              )}
              {data.page < totalPages && (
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
