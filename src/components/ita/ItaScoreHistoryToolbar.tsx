"use client";

import { FileDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";

export type ItaScoreMatrixRow = {
  itaCode: string;
  title: { th: string; en: string };
  /** Per-year { score, status } — null/undefined when the year has no record. */
  years: Record<
    number,
    { score: number | null; status: string | null } | null | undefined
  >;
};

export type ItaScoreExportLabels = {
  exportCsv: string;
  statusLatest: string;
  titleTh: string;
  titleEn: string;
};

/**
 * CSV export for the ITA score-history matrix (indicators × fiscal years).
 * Generates the file client-side (BOM-prefixed so Thai text opens correctly
 * in Excel) from the data the page already rendered — no extra server call.
 */
export function ItaScoreHistoryToolbar({
  rows,
  years,
  lang,
  labels,
}: {
  rows: ItaScoreMatrixRow[];
  /** Years in display order (newest first). */
  years: number[];
  lang: Locale;
  labels: ItaScoreExportLabels;
}) {
  const exportCsv = () => {
    const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US");
    const header = [
      "รหัส",
      labels.titleTh,
      labels.titleEn,
      ...years.map((year) => String(year)),
      labels.statusLatest,
    ];
    const lines = rows.map((row) => {
      const cells = years.map((year) => {
        const cell = row.years[year];
        return cell?.score === null || cell?.score === undefined
          ? ""
          : nf.format(cell.score);
      });
      // Latest-year status (first year with a record).
      const latestStatus =
        years
          .map((year) => row.years[year]?.status)
          .find((status) => status !== null && status !== undefined) ?? "";
      return [
        row.itaCode,
        row.title.th,
        row.title.en,
        ...cells,
        latestStatus,
      ]
        .map((cell) => {
          const raw = String(cell ?? "");
          if (/[",\r\n]/.test(raw)) return `"${raw.replace(/"/g, '""')}"`;
          return raw;
        })
        .join(",");
    });

    const csv = `\uFEFF${[header, ...lines].join("\r\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `ita-score-history-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
      <FileDown aria-hidden />
      {labels.exportCsv}
    </Button>
  );
}
