"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import type { SysAuditLogRow } from "@/db/schema/approval";
import { cn } from "@/lib/utils";

/** Badge tone per audit action (compliance-friendly colors). */
function actionTone(action: string): string {
  switch (action) {
    case "APPROVE":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    case "REJECT":
    case "DELETE":
      return "bg-rose-500/10 text-rose-600 dark:text-rose-400";
    case "CREATE":
      return "bg-sky-500/10 text-sky-600 dark:text-sky-400";
    case "UPDATE":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
    case "SUBMIT":
      return "bg-violet-500/10 text-violet-600 dark:text-violet-400";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function JsonBlock({ value }: { value: unknown }) {
  if (value === null || value === undefined) return null;
  let text: string;
  try {
    text = JSON.stringify(value, null, 2);
  } catch {
    text = String(value);
  }
  return (
    <pre className="max-h-48 overflow-auto rounded-lg bg-muted/60 px-3 py-2 font-mono text-xs leading-relaxed text-foreground/80">
      {text}
    </pre>
  );
}

/**
 * Read-only `sys_audit_logs` table for `/admin/audit-logs`. Each row can be
 * expanded to inspect the change-tracking payloads (old/new values,
 * metadata) and the request context (IP / user-agent).
 */
export function AuditLogTable({
  rows,
  dict,
  lang,
}: {
  rows: SysAuditLogRow[];
  dict: Dictionary;
  lang: Locale;
}) {
  const t = dict.admin.auditLogs;
  const [openId, setOpenId] = useState<number | null>(null);
  const df = new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
      <table className="w-full min-w-[860px] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-xs tracking-wide text-muted-foreground uppercase">
            <th scope="col" className="px-4 py-3 font-semibold">
              {t.timeCol}
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              {t.moduleCol}
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              {t.actionCol}
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              {t.userCol}
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              {t.entityCol}
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              {t.ipCol}
            </th>
            <th scope="col" className="w-10 px-2 py-3">
              <span className="sr-only">{t.detailsLabel}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const open = openId === row.id;
            const hasDetails =
              row.oldValues !== null ||
              row.newValues !== null ||
              row.metadata !== null ||
              Boolean(row.userAgent);
            return (
              <Fragment key={row.id}>
                <tr className="border-b border-border last:border-0 hover:bg-muted/40">
                  <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                    {df.format(row.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="outline"
                      className="rounded-md font-mono text-[11px]"
                    >
                      {row.module}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {row.module === "E_APPROVAL" && row.action === "E_CMS_EXPORT" ? (
                      <Link
                        href={`/${lang}/admin/approval/history`}
                        title={dict.admin.approval.historyAction}
                        className="inline-flex items-center gap-1.5 rounded-md font-mono text-[11px] transition-opacity hover:opacity-80"
                      >
                        <Badge
                          className={cn(
                            "rounded-md font-mono text-[11px]",
                            actionTone(row.action),
                          )}
                        >
                          {row.action}
                        </Badge>
                        <span className="text-xs text-muted-foreground">↗</span>
                      </Link>
                    ) : (
                      <Badge className={cn("rounded-md font-mono text-[11px]", actionTone(row.action))}>
                        {row.action}
                      </Badge>
                    )}
                  </td>
                  <td className="max-w-[180px] px-4 py-3">
                    <span className="block truncate font-mono text-xs text-foreground/80">
                      {row.actorUserId}
                    </span>
                  </td>
                  <td className="max-w-[160px] px-4 py-3">
                    {row.entityId ? (
                      <span className="block truncate font-mono text-xs text-foreground/80">
                        {row.entityId}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground/60">
                        {t.noEntity}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {row.ipAddress ?? "—"}
                  </td>
                  <td className="px-2 py-3 text-right">
                    {hasDetails && (
                      <button
                        type="button"
                        onClick={() => setOpenId(open ? null : row.id)}
                        aria-expanded={open}
                        aria-label={t.detailsLabel}
                        className="inline-flex items-center justify-center rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                      >
                        {open ? (
                          <ChevronDown className="size-4" aria-hidden />
                        ) : (
                          <ChevronRight className="size-4" aria-hidden />
                        )}
                      </button>
                    )}
                  </td>
                </tr>
                {open && (
                  <tr className="border-b border-border bg-muted/20 last:border-0">
                    <td colSpan={7} className="px-4 py-4">
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {(row.oldValues !== null || row.newValues !== null) && (
                          <div className="space-y-2">
                            {row.oldValues !== null && (
                              <div>
                                <p className="mb-1 text-xs font-semibold text-muted-foreground">
                                  {t.oldValuesLabel}
                                </p>
                                <JsonBlock value={row.oldValues} />
                              </div>
                            )}
                            {row.newValues !== null && (
                              <div>
                                <p className="mb-1 text-xs font-semibold text-muted-foreground">
                                  {t.newValuesLabel}
                                </p>
                                <JsonBlock value={row.newValues} />
                              </div>
                            )}
                          </div>
                        )}
                        <div className="space-y-2">
                          {row.metadata !== null && (
                            <div>
                              <p className="mb-1 text-xs font-semibold text-muted-foreground">
                                {t.metadataLabel}
                              </p>
                              <JsonBlock value={row.metadata} />
                            </div>
                          )}
                          {row.userAgent && (
                            <p className="break-words font-mono text-xs text-muted-foreground">
                              <span className="font-semibold">{t.userAgentLabel}: </span>
                              {row.userAgent}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
