"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import type { ItaScoreTrendPoint } from "@/lib/data-service";
import { ITA_PASS_THRESHOLD, ITA_TARGET_SCORE } from "@/lib/ita-constants";
import {
  buildTrendSvg,
  downloadBlob,
  svgToPngBlob,
  trendToCsv,
} from "@/lib/ita-trend-export";

/**
 * PNG/CSV export buttons for the ITA score trend chart. Renders a light,
 * report-ready PNG (SVG → canvas, no library) and a BOM-prefixed CSV that
 * opens correctly in Excel with Thai text.
 */
export function ItaTrendExportButtons({
  data,
  dict,
  lang,
}: {
  data: ItaScoreTrendPoint[];
  dict: Dictionary;
  lang: Locale;
}) {
  const t = dict.admin.dashboard;
  const [busy, setBusy] = useState<"png" | "csv" | null>(null);

  if (data.length < 2) {
    return null;
  }

  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  const avg = data.reduce((sum, point) => sum + point.score, 0) / data.length;
  const date = new Date().toISOString().slice(0, 10);

  const exportPng = async () => {
    setBusy("png");
    try {
      const svg = buildTrendSvg(data, {
        lang,
        title: t.trendTitle,
        subtitle: t.trendSubtitle,
        note: t.trendNote
          .replace("{avg}", nf.format(avg))
          .replace("{target}", String(ITA_TARGET_SCORE)),
        averageLabel: t.trendAverage,
        passZone: t.trendPassZone.replace(
          "{threshold}",
          String(ITA_PASS_THRESHOLD),
        ),
        belowZone: t.trendBelowZone.replace(
          "{threshold}",
          String(ITA_PASS_THRESHOLD),
        ),
        targetLabel: `${t.trendTarget} ${ITA_TARGET_SCORE}`,
      });
      const blob = await svgToPngBlob(svg);
      downloadBlob(blob, `ita-score-trend-${date}.png`);
    } finally {
      setBusy(null);
    }
  };

  const exportCsv = () => {
    const blob = new Blob(
      [
        trendToCsv(data, {
          average: t.trendAverage,
          target: t.trendTarget,
        }),
      ],
      { type: "text/csv;charset=utf-8" },
    );
    downloadBlob(blob, `ita-score-trend-${date}.csv`);
  };

  return (
    <div className="flex items-center gap-2" aria-label={t.trendExportLabel}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={exportPng}
        disabled={busy !== null}
        aria-label={t.trendExportPng}
      >
        {busy === "png" ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <Download className="size-4" aria-hidden />
        )}
        <span className="hidden sm:inline">{t.trendExportPng}</span>
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={exportCsv}
        disabled={busy !== null}
        aria-label={t.trendExportCsv}
      >
        <FileSpreadsheet className="size-4" aria-hidden />
        <span className="hidden sm:inline">{t.trendExportCsv}</span>
      </Button>
    </div>
  );
}
