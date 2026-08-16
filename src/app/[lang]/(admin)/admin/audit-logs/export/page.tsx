import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ScrollText } from "lucide-react";

import { AutoPrint } from "@/components/admin/AutoPrint";
import { Badge } from "@/components/ui/badge";
import { getDictionary, getLocale } from "@/i18n/request";
import { getAuditLogsExport } from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/audit-logs/export",
    title: `${dict.admin.auditLogs.title} · ${dict.admin.auditLogs.exportPdf}`,
    description: dict.admin.auditLogs.subtitle,
  });
}

/**
 * Printable audit-log report — `/admin/audit-logs/export`. Renders every row
 * matching the current filters (same URL search params as the listing page)
 * as a clean print-friendly table and auto-opens the browser print dialog
 * (save-as-PDF) via `AutoPrint` — the PDF evidence file for inspections.
 * Admin layout guard applies (auth). The admin chrome (sidebar / top bars)
 * is hidden on print via `print:hidden` classes in `AdminShell` /
 * `AppSidebar`.
 */
export default async function AuditLogsExportPage({
  searchParams,
}: {
  searchParams: Promise<{
    module?: string;
    action?: string;
    q?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const [dict, lang, params] = await Promise.all([
    getDictionary(),
    getLocale(),
    searchParams,
  ]);
  const t = dict.admin.auditLogs;
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");

  const rows = await getAuditLogsExport({
    module: params.module || undefined,
    action: params.action || undefined,
    query: params.q?.trim() || undefined,
    from: params.from || undefined,
    to: params.to || undefined,
  });

  const filters: Array<{ label: string; value: string }> = [];
  if (params.module) filters.push({ label: t.moduleLabel, value: params.module });
  if (params.action) filters.push({ label: t.actionLabel, value: params.action });
  if (params.q?.trim()) filters.push({ label: t.searchLabel, value: params.q.trim() });
  if (params.from) filters.push({ label: t.fromLabel, value: params.from });
  if (params.to) filters.push({ label: t.toLabel, value: params.to });

  const generatedAt = new Intl.DateTimeFormat(
    lang === "th" ? "th-TH" : "en-US",
    { dateStyle: "long", timeStyle: "short" },
  ).format(new Date());

  const backHref = `/${lang}/admin/audit-logs`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      {/* Print header */}
      <header className="mb-6 border-b border-border pb-4 print:border-black/20">
        <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
          {t.title}
        </p>
        <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {t.title} — {t.exportPdf}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>
            {t.totalLabel.replace("{count}", nf.format(rows.length))}
          </span>
          <span>
            {t.generatedLabel}: {generatedAt}
          </span>
        </div>
        {filters.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {filters.map((f) => (
              <Badge
                key={`${f.label}-${f.value}`}
                variant="outline"
                className="rounded-full text-[11px]"
              >
                {f.label}: {f.value}
              </Badge>
            ))}
          </div>
        )}
      </header>

      {/* Non-print toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t.backLabel}
        </Link>
        <span className="ml-auto">
          <AutoPrint label={t.printLabel} />
        </span>
      </div>

      {/* Report table */}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center print:hidden">
          <ScrollText className="mx-auto size-8 text-muted-foreground/60" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">{t.noResults}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full border-collapse bg-card text-xs print:text-[10px]">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left print:bg-black/5">
                <th className="px-3 py-2 font-bold tracking-wide text-muted-foreground uppercase">
                  {t.timeCol}
                </th>
                <th className="px-3 py-2 font-bold tracking-wide text-muted-foreground uppercase">
                  {t.moduleCol}
                </th>
                <th className="px-3 py-2 font-bold tracking-wide text-muted-foreground uppercase">
                  {t.actionCol}
                </th>
                <th className="px-3 py-2 font-bold tracking-wide text-muted-foreground uppercase">
                  {t.userCol}
                </th>
                <th className="px-3 py-2 font-bold tracking-wide text-muted-foreground uppercase">
                  {t.entityCol}
                </th>
                <th className="px-3 py-2 font-bold tracking-wide text-muted-foreground uppercase">
                  {t.oldValuesLabel}
                </th>
                <th className="px-3 py-2 font-bold tracking-wide text-muted-foreground uppercase">
                  {t.newValuesLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const time = new Intl.DateTimeFormat(
                  lang === "th" ? "th-TH" : "en-US",
                  {
                    dateStyle: "short",
                    timeStyle: "medium",
                  },
                ).format(row.createdAt);
                const oldValues = row.oldValues
                  ? JSON.stringify(row.oldValues)
                  : "";
                const newValues = row.newValues
                  ? JSON.stringify(row.newValues)
                  : "";
                return (
                  <tr
                    key={row.id}
                    className="break-inside-avoid border-b border-border/60 last:border-b-0"
                  >
                    <td className="px-3 py-2 whitespace-nowrap tabular-nums text-muted-foreground">
                      {time}
                    </td>
                    <td className="px-3 py-2 font-medium text-foreground">
                      {row.module}
                    </td>
                    <td className="px-3 py-2 text-foreground">{row.action}</td>
                    <td className="px-3 py-2 font-mono text-[10px] break-all text-muted-foreground print:text-[8px]">
                      {row.actorUserId}
                    </td>
                    <td className="px-3 py-2 font-mono text-[10px] break-all text-muted-foreground print:text-[8px]">
                      {row.entityId ?? t.noEntity}
                    </td>
                    <td className="px-3 py-2 font-mono text-[10px] break-all text-muted-foreground print:text-[8px]">
                      {oldValues || t.noEntity}
                    </td>
                    <td className="px-3 py-2 font-mono text-[10px] break-all text-muted-foreground print:text-[8px]">
                      {newValues || t.noEntity}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Print footer */}
      <footer className="mt-6 hidden border-t border-border pt-3 text-[10px] text-muted-foreground print:block print:border-black/20">
        {t.title} — {t.generatedLabel}: {generatedAt}
      </footer>

      <style>{`
        @media print {
          @page { margin: 1.2cm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
    </div>
  );
}
