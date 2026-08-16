import type { Locale } from "@/i18n/config";
import type { ItaScoreTrendPoint } from "@/lib/data-service";
import { ITA_PASS_THRESHOLD } from "@/lib/ita-constants";

/**
 * Export helpers for the ITA score trend chart. Both exporters are
 * dependency-free:
 * - PNG — the chart is re-rendered as an inline SVG (same 70–100 scale,
 *   status zones, threshold/target lines and colors as the on-screen chart)
 *   and rasterized to a PNG via a canvas at 2x scale, so the image stays
 *   crisp when embedded in a report.
 * - CSV — plain comma-separated file with a UTF-8 BOM so Excel opens Thai
 *   text correctly, plus average/target summary rows.
 */

export const TREND_SVG_WIDTH = 960;
export const TREND_SVG_HEIGHT = 470;

// Same scale window as ItaScoreTrendChart — year-over-year movement stays
// visible instead of flattening against a full 0–100 axis.
const FLOOR = 70;
const CEIL = 100;
const SPAN = CEIL - FLOOR;

const PLOT_LEFT = 100;
const PLOT_RIGHT = 930;
const PLOT_TOP = 110;
const PLOT_BOTTOM = 380;

const C = {
  bg: "#ffffff",
  ink: "#1c1917", // title / best-year score
  strong: "#57534e", // year labels, other scores
  muted: "#78716c", // subtitle, caption, avg tag
  faint: "#a8a29e", // non-best bars, axis labels
  grid: "#e7e5e4",
  bar: "#292524", // best-year bar (≈ theme primary)
  deltaUp: "#059669",
  deltaDown: "#e11d48",
  pass: "#059669", // passing zone (≥ threshold)
  below: "#e11d48", // below-standard zone
  target: "#d97706", // target line (amber)
};

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Render the trend chart as a standalone SVG image (light background, ready
 * to embed in a report). Title/subtitle/caption are passed in so the export
 * matches the current locale.
 */
export function buildTrendSvg(
  data: ItaScoreTrendPoint[],
  opts: {
    lang: Locale;
    title: string;
    subtitle: string;
    note: string;
    averageLabel: string;
    passZone: string;
    belowZone: string;
    targetLabel: string;
  },
): string {
  const {
    lang,
    title,
    subtitle,
    note,
    averageLabel,
    passZone,
    belowZone,
    targetLabel,
  } = opts;
  const nf = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  const fmt = (value: number) => nf.format(value);

  const plotH = PLOT_BOTTOM - PLOT_TOP;
  const plotW = PLOT_RIGHT - PLOT_LEFT;
  const yFor = (value: number) =>
    PLOT_BOTTOM - ((value - FLOOR) / SPAN) * plotH;
  const heightFor = (value: number) =>
    Math.max(0.04 * plotH, ((value - FLOOR) / SPAN) * plotH);

  const avg = data.reduce((sum, point) => sum + point.score, 0) / data.length;
  const maxScore = Math.max(...data.map((point) => point.score));

  // Status zones split at the ITA passing threshold (85).
  const thresholdY = yFor(ITA_PASS_THRESHOLD);
  const zones = [
    `<rect x="${PLOT_LEFT}" y="${PLOT_TOP}" width="${plotW}" height="${(thresholdY - PLOT_TOP).toFixed(1)}" fill="${C.pass}" fill-opacity="0.07"/>`,
    `<rect x="${PLOT_LEFT}" y="${thresholdY.toFixed(1)}" width="${plotW}" height="${(PLOT_BOTTOM - thresholdY).toFixed(1)}" fill="${C.below}" fill-opacity="0.04"/>`,
    `<line x1="${PLOT_LEFT}" y1="${thresholdY.toFixed(1)}" x2="${PLOT_RIGHT}" y2="${thresholdY.toFixed(1)}" stroke="${C.pass}" stroke-opacity="0.5" stroke-width="1" stroke-dasharray="4 3"/>`,
    `<line x1="${PLOT_LEFT}" y1="${PLOT_TOP}" x2="${PLOT_RIGHT}" y2="${PLOT_TOP}" stroke="${C.target}" stroke-width="2" stroke-dasharray="7 5"/>`,
  ].join("\n");

  const grid = [];
  for (let value = FLOOR; value <= CEIL; value += 5) {
    const y = yFor(value);
    grid.push(
      `<line x1="${PLOT_LEFT}" y1="${y}" x2="${PLOT_RIGHT}" y2="${y}" stroke="${C.grid}" stroke-width="1"/>`,
    );
    grid.push(
      `<text x="${PLOT_LEFT - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="${C.faint}">${value}</text>`,
    );
  }

  const slot = plotW / data.length;
  const barW = Math.min(80, slot * 0.55);
  const bars = data
    .map((point, index) => {
      const centerX = PLOT_LEFT + slot * index + slot / 2;
      const barX = centerX - barW / 2;
      const barH = heightFor(point.score);
      const barY = PLOT_BOTTOM - barH;
      const isBest = point.score === maxScore;
      const prev = index > 0 ? data[index - 1]!.score : null;
      const delta = prev === null ? null : point.score - prev;
      const parts = [
        `<rect x="${barX.toFixed(1)}" y="${barY.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="${isBest ? C.bar : C.faint}"/>`,
        `<text x="${centerX.toFixed(1)}" y="${(barY - 10).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="${isBest ? C.ink : C.strong}">${fmt(point.score)}</text>`,
        `<text x="${centerX.toFixed(1)}" y="${PLOT_BOTTOM + 24}" text-anchor="middle" font-size="13" font-weight="500" fill="${C.strong}">${point.year}</text>`,
      ];
      if (delta !== null && delta !== 0) {
        parts.push(
          `<text x="${centerX.toFixed(1)}" y="${PLOT_BOTTOM + 44}" text-anchor="middle" font-size="12" font-weight="600" fill="${delta > 0 ? C.deltaUp : C.deltaDown}">${delta > 0 ? "+" : ""}${fmt(delta)}</text>`,
        );
      }
      return parts.join("");
    })
    .join("");

  const avgY = Math.min(
    Math.max(yFor(avg), PLOT_TOP + 12),
    PLOT_BOTTOM - 12,
  );
  const avgLine = `<line x1="${PLOT_LEFT}" y1="${avgY.toFixed(1)}" x2="${PLOT_RIGHT}" y2="${avgY.toFixed(1)}" stroke="${C.faint}" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  const avgTag = `<text x="${PLOT_RIGHT}" y="${(avgY - 8).toFixed(1)}" text-anchor="end" font-size="12" font-weight="600" fill="${C.muted}">${averageLabel} ${fmt(avg)}</text>`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${TREND_SVG_WIDTH}" height="${TREND_SVG_HEIGHT}" viewBox="0 0 ${TREND_SVG_WIDTH} ${TREND_SVG_HEIGHT}" font-family="'Segoe UI', system-ui, -apple-system, sans-serif">`,
    `<rect width="${TREND_SVG_WIDTH}" height="${TREND_SVG_HEIGHT}" fill="${C.bg}"/>`,
    `<text x="${PLOT_LEFT}" y="46" font-size="22" font-weight="700" fill="${C.ink}">${escapeXml(title)}</text>`,
    `<text x="${PLOT_LEFT}" y="70" font-size="13" fill="${C.muted}">${escapeXml(subtitle)}</text>`,
    zones,
    ...grid,
    avgLine,
    avgTag,
    bars,
    // Legend: pass/below chips + target line sample
    `<rect x="${PLOT_LEFT}" y="418" width="12" height="12" rx="2" fill="${C.pass}" fill-opacity="0.7"/>`,
    `<text x="${PLOT_LEFT + 18}" y="428" font-size="12" fill="${C.muted}">${escapeXml(passZone)}</text>`,
    `<rect x="240" y="418" width="12" height="12" rx="2" fill="${C.below}" fill-opacity="0.5"/>`,
    `<text x="258" y="428" font-size="12" fill="${C.muted}">${escapeXml(belowZone)}</text>`,
    `<line x1="430" y1="424" x2="446" y2="424" stroke="${C.target}" stroke-width="2" stroke-dasharray="7 5"/>`,
    `<text x="454" y="428" font-size="12" fill="${C.muted}">${escapeXml(targetLabel)}</text>`,
    `<text x="${PLOT_LEFT}" y="452" font-size="12" fill="${C.muted}">${escapeXml(note)}</text>`,
    "</svg>",
  ].join("\n");
}

/**
 * CSV with a UTF-8 BOM (Excel-friendly for Thai text) and dot decimals.
 * Includes a Delta column plus Average/Target summary rows.
 */
export function trendToCsv(
  data: ItaScoreTrendPoint[],
  labels: { average: string; target: string },
): string {
  const rows: (string | number)[][] = [["Year", "Score", "Delta"]];
  let prev: number | null = null;
  for (const point of data) {
    const delta =
      prev === null ? "" : Number((point.score - prev).toFixed(1));
    rows.push([point.year, point.score.toFixed(1), delta]);
    prev = point.score;
  }
  const avg = data.reduce((sum, point) => sum + point.score, 0) / data.length;
  rows.push([]);
  rows.push([labels.average, avg.toFixed(1), ""]);
  rows.push([labels.target, "100.0", ""]);
  return "\uFEFF" + rows.map((row) => row.join(",")).join("\r\n");
}

/** Rasterize an SVG string to a PNG blob (client-side, 2x for crispness). */
export async function svgToPngBlob(svg: string, scale = 2): Promise<Blob> {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to rasterize SVG image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth * scale;
    canvas.height = img.naturalHeight * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);
    const png = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!png) throw new Error("PNG encoding failed");
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Trigger a browser download for a blob with the given filename. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
