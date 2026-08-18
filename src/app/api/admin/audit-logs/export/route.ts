import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { getAuditLogsExport } from "@/lib/data-service";
import type { SysAuditLogRow } from "@/db/schema/approval";
import type { DictionaryBase } from "@/i18n/request";

export const runtime = "nodejs";

/**
 * `GET /api/admin/audit-logs/export` — downloads the currently filtered
 * audit trail (`sys_audit_logs`) as CSV for audit-evidence files.
 *
 * Query params mirror the `/admin/audit-logs` page filters:
 * `module`, `action`, `q`, `from`, `to`, `lang` (th|en — column headers).
 * Admin-only: a session with an admin role is required (the same policy as
 * every other admin mutation/export endpoint).
 *
 * The CSV is UTF-8 with a BOM so Thai text opens correctly in Excel.
 */
export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user || !isAdminRole(session.user.role)) {
      return NextResponse.json(
        { ok: false, error: "unauthorized" },
        { status: 401 },
      );
    }

    const url = new URL(request.url);
    const lang = url.searchParams.get("lang") === "en" ? "en" : "th";
    const rows = await getAuditLogsExport({
      module: url.searchParams.get("module") || undefined,
      action: url.searchParams.get("action") || undefined,
      query: url.searchParams.get("q")?.trim() || undefined,
      from: url.searchParams.get("from") || undefined,
      to: url.searchParams.get("to") || undefined,
    });

    const dict = (
      lang === "en"
        ? await import("@/i18n/dictionaries/en.json")
        : await import("@/i18n/dictionaries/th.json")
    ).default as DictionaryBase;
    const t = dict.admin.auditLogs;

    const csv = buildCsv(rows, t);
    const date = new Date().toISOString().slice(0, 10);
    return new Response(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="audit-logs-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/admin/audit-logs/export error:", error);
    return NextResponse.json(
      { ok: false, error: "export failed" },
      { status: 500 },
    );
  }
}

/** Quote a CSV field (commas / quotes / newlines) and keep values as text. */
function csvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

/** Compact JSON for the old/new/metadata cells. */
function jsonCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
}

function buildCsv(rows: SysAuditLogRow[], t: DictionaryBase["admin"]["auditLogs"]): string {
  const header = [
    t.timeCol,
    t.moduleCol,
    t.actionCol,
    t.userCol,
    t.entityCol,
    t.ipCol,
    t.oldValuesLabel,
    t.newValuesLabel,
    t.metadataLabel,
    t.userAgentLabel,
  ]
    .map(csvCell)
    .join(",");

  const lines = rows.map((row) =>
    [
      row.createdAt.toISOString(),
      row.module,
      row.action,
      row.actorUserId,
      row.entityId ?? "",
      row.ipAddress ?? "",
      jsonCell(row.oldValues),
      jsonCell(row.newValues),
      jsonCell(row.metadata),
      row.userAgent ?? "",
    ]
      .map(csvCell)
      .join(","),
  );

  return [header, ...lines].join("\r\n");
}
