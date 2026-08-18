import { NextResponse } from "next/server";

import { listECmsExportLogs } from "@/app/actions/approval";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import type { DictionaryBase } from "@/i18n/request";

export const runtime = "nodejs";

/**
 * `GET /api/admin/approval/history/export` — downloads the currently
 * filtered e-CMS export/send history as CSV (delivery record for e-Saraban
 * governance). Query params mirror the `/admin/approval/history` filters:
 * `q`, `from`, `to`, `lang` (th|en — column headers). Exports every
 * matching row (no pagination). Admin-only, UTF-8 with BOM so Thai text
 * opens correctly in Excel.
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
    const { rows } = await listECmsExportLogs({
      q: url.searchParams.get("q")?.trim() || undefined,
      from: url.searchParams.get("from") || undefined,
      to: url.searchParams.get("to") || undefined,
      status: url.searchParams.get("status") || undefined,
      speed: url.searchParams.get("speed") || undefined,
    });

    const dict = (
      lang === "en"
        ? await import("@/i18n/dictionaries/en.json")
        : await import("@/i18n/dictionaries/th.json")
    ).default as DictionaryBase;
    const t = dict.admin.approval;

    const csv = buildCsv(rows, lang, t);
    const date = new Date().toISOString().slice(0, 10);
    return new Response(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="ecms-history-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/admin/approval/history/export error:", error);
    return NextResponse.json(
      { ok: false, error: "export failed" },
      { status: 500 },
    );
  }
}

/** Quote a CSV field (commas / quotes / newlines) and keep values as text. */
function csvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  if (/[\",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, "\"\"")}"`;
  }
  return raw;
}

function buildCsv(
  rows: Awaited<ReturnType<typeof listECmsExportLogs>>["rows"],
  lang: "th" | "en",
  t: DictionaryBase["admin"]["approval"],
): string {
  const header = [
    t.historyTimeCol,
    t.numberLabel,
    t.titleLabel,
    t.titleLabelEn,
    t.historyAdapterCol,
    t.historyMessageCol,
    t.historyActorCol,
  ]
    .map(csvCell)
    .join(",");

  const lines = rows.map((row) =>
    [
      row.createdAt.toISOString(),
      row.documentNumber ?? "",
      row.documentTitle?.th ?? "",
      row.documentTitle?.en ?? "",
      row.adapter ?? "",
      row.messageId ?? "",
      row.actorUserId,
    ]
      .map(csvCell)
      .join(","),
  );

  return [header, ...lines].join("\r\n");
}
