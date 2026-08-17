import path from "node:path";
import type { ReactElement } from "react";
import { NextResponse } from "next/server";
import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
  type DocumentProps,
} from "@react-pdf/renderer";

import { getDb } from "@/db";
import { generatedPdfLogs } from "@/db/schema";
import {
  getItaYearEvaluation,
  type ItaYearEvaluation,
} from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * `GET /api/reports/ita-pdf?year=2569&lang=th` — on-demand ITA annual report
 * PDF (`docs/update/1.md` §1 / §3, React-PDF generator).
 *
 * Renders the same per-year dossier as `/ita/evaluation/[year]` (O1–O41
 * indicators with status / score / attached documents, grouped by the four
 * ITA bands) into a downloadable PDF, so assessors and the public can attach
 * the year summary to reports without re-typing it. Every generation is
 * recorded in `generated_pdf_logs` (report type + fiscal year + self URL).
 *
 * - `?year=` (optional) — fiscal year; defaults to the newest year present.
 * - `?lang=` (optional) — `th` (default) | `en` for labels.
 * - `200` — `application/pdf` (inline filename `ITA-Report-<year>.pdf`)
 * - `400` — malformed year
 * - `404` — no evaluation data for that year / demo mode without a database
 * - `500` — generation failure
 *
 * Public endpoint (assessment data is public information, same as /api/ita/*).
 */

// Sarabun ships Thai glyph coverage (Helvetica cannot render Thai) — the
// fonts are bundled in `public/fonts/` so generation never depends on a
// network fetch. `fontkit` opens the source by path when the src is a local
// file path string (the @react-pdf runtime supports both URLs and paths).
const FONT_DIR = path.join(process.cwd(), "public", "fonts");
Font.register({
  family: "Sarabun",
  fonts: [
    { src: path.join(FONT_DIR, "Sarabun-Regular.ttf"), fontWeight: 400 },
    { src: path.join(FONT_DIR, "Sarabun-Bold.ttf"), fontWeight: 700 },
  ],
});

const GROUP_LABEL = {
  basic: { th: "ข้อมูลพื้นฐาน", en: "Basic Information" },
  procurement: { th: "การจัดซื้อจัดจ้าง", en: "Procurement" },
  hr: { th: "การบริหารทรัพยากรบุคคล", en: "Human Resources" },
  integrity: { th: "การส่งเสริมความโปร่งใส", en: "Integrity & Transparency" },
} as const;

const STATUS_LABEL = {
  published: { th: "เผยแพร่แล้ว", en: "Published" },
  preparing: { th: "กำลังจัดเตรียม", en: "Preparing" },
  pending: { th: "ยังไม่ดำเนินการ", en: "Pending" },
} as const;

const ORG_NAME = {
  th: "องค์การบริหารส่วนตำบลทุ่งสุข",
  en: "Thung Suk Subdistrict Administrative Organization",
} as const;

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 9.5,
    fontFamily: "Sarabun",
    color: "#1a1a1a",
  },
  header: { borderBottomWidth: 1.5, borderBottomColor: "#b45309", paddingBottom: 10 },
  org: { fontSize: 11, fontWeight: 700, color: "#7c2d12" },
  title: { fontSize: 15, fontWeight: 700, marginTop: 4 },
  subtitle: { fontSize: 8.5, color: "#6b7280", marginTop: 3 },
  summaryRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    marginBottom: 4,
  },
  summaryCard: {
    flex: 1,
    borderWidth: 0.75,
    borderColor: "#d1d5db",
    borderRadius: 4,
    padding: 8,
  },
  summaryValue: { fontSize: 13, fontWeight: 700 },
  summaryLabel: { fontSize: 7.5, color: "#6b7280", marginTop: 2 },
  group: { marginTop: 14 },
  groupHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    backgroundColor: "#f3f4f6",
    padding: "6 8",
    borderRadius: 3,
    borderLeftWidth: 3,
    borderLeftColor: "#b45309",
  },
  groupTitle: { fontSize: 11, fontWeight: 700 },
  groupRange: { fontSize: 8, color: "#b45309", fontFamily: "Helvetica" },
  table: { marginTop: 4 },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e7eb",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  rowHeader: {
    flexDirection: "row",
    borderBottomWidth: 0.75,
    borderBottomColor: "#9ca3af",
    paddingVertical: 4,
    paddingHorizontal: 4,
    fontSize: 7.5,
    fontWeight: 700,
    color: "#374151",
  },
  colCode: { width: "8%", fontFamily: "Helvetica", fontSize: 8.5, fontWeight: 700, color: "#7c2d12" },
  colTitle: { width: "56%", paddingRight: 6 },
  colStatus: { width: "15%", fontSize: 8 },
  colScore: { width: "8%", textAlign: "center", fontFamily: "Helvetica", fontSize: 8.5 },
  colDocs: { width: "13%", textAlign: "right", fontFamily: "Helvetica", fontSize: 8.5, color: "#6b7280" },
  docsBlock: { paddingLeft: "8%", paddingBottom: 6 },
  docLine: {
    flexDirection: "row",
    gap: 4,
    paddingVertical: 1,
    fontSize: 7.5,
    color: "#4b5563",
  },
  docBullet: { width: 6 },
  footer: {
    position: "absolute",
    bottom: 18,
    left: 32,
    right: 32,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: "#d1d5db",
    paddingTop: 4,
    fontSize: 7,
    color: "#9ca3af",
  },
});

function createReportElement(props: {
  lang: "th" | "en";
  year: number;
  evaluation: ItaYearEvaluation;
  generatedAt: Date;
}): ReactElement<DocumentProps> {
  // Constructed outside the try/catch in GET (the repo's lint rule forbids
  // JSX inside try blocks; React-PDF renders it with its own reconciler).
  return <ItaReportPdf {...props} />;
}

function ItaReportPdf({
  lang,
  year,
  evaluation,
  generatedAt,
}: {
  lang: "th" | "en";
  year: number;
  evaluation: ItaYearEvaluation;
  generatedAt: Date;
}) {
  const t = lang === "th" ? "th" : "en";
  const g = (m: Record<"th" | "en", string>) => m[t];
  const { summary } = evaluation;
  const bhYear = year + 543; // CE → Buddhist Era

  return (
    <Document
      title={`ITA Report ${year}`}
      author={g(ORG_NAME)}
      language={lang === "th" ? "th" : "en"}
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.org}>{g(ORG_NAME)}</Text>
          <Text style={styles.title}>
            {lang === "th"
              ? `รายงานสรุปการประเมิน ITA ประจำปีงบประมาณ พ.ศ. ${bhYear} (O1–O41)`
              : `ITA Assessment Summary — Fiscal Year ${year} (O1–O41)`}
          </Text>
          <Text style={styles.subtitle}>
            {lang === "th"
              ? `สร้างเมื่อ ${generatedAt.toLocaleDateString("th-TH", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })} · ข้อมูลจากระบบเปิดเผยข้อมูล ITA`
              : `Generated ${generatedAt.toLocaleDateString("en-US")} · source: ITA disclosure system`}
          </Text>
        </View>

        {/* Summary strip */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {summary.averageScore !== null ? `${summary.averageScore}/100` : "—"}
            </Text>
            <Text style={styles.summaryLabel}>
              {lang === "th" ? "คะแนนเฉลี่ย" : "Average score"}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {summary.scoredCount}/{summary.total}
            </Text>
            <Text style={styles.summaryLabel}>
              {lang === "th" ? "ตัวชี้วัดที่ให้คะแนนแล้ว" : "Indicators scored"}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {summary.withDocuments}/{summary.total}
            </Text>
            <Text style={styles.summaryLabel}>
              {lang === "th" ? "ตัวชี้วัดที่มีเอกสารเปิดเผย" : "Indicators with documents"}
            </Text>
          </View>
        </View>

        {/* Per-band indicator tables */}
        {(["basic", "procurement", "hr", "integrity"] as const).map((band) => {
          const items = evaluation.indicators.filter(
            (item) => item.group === band,
          );
          if (items.length === 0) return null;
          return (
            <View key={band} style={styles.group} wrap={false}>
              <View style={styles.groupHeader}>
                <Text style={styles.groupTitle}>{g(GROUP_LABEL[band])}</Text>
                <Text style={styles.groupRange}>
                  {items[0].itaCode.toUpperCase()}–{items[items.length - 1].itaCode.toUpperCase()}
                </Text>
              </View>
              <View style={styles.table}>
                <View style={styles.rowHeader}>
                  <Text style={styles.colCode}>CODE</Text>
                  <Text style={styles.colTitle}>
                    {lang === "th" ? "ตัวชี้วัด" : "Indicator"}
                  </Text>
                  <Text style={styles.colStatus}>
                    {lang === "th" ? "สถานะ" : "Status"}
                  </Text>
                  <Text style={styles.colScore}>SCORE</Text>
                  <Text style={styles.colDocs}>
                    {lang === "th" ? "เอกสาร" : "DOCS"}
                  </Text>
                </View>
                {items.map((item) => (
                  <View key={item.itaCode} wrap={false}>
                    <View style={styles.row}>
                      <Text style={styles.colCode}>{item.itaCode.toUpperCase()}</Text>
                      <Text style={styles.colTitle}>
                        {getLocalizedText(item.title, lang)}
                      </Text>
                      <Text style={styles.colStatus}>
                        {item.status ? g(STATUS_LABEL[item.status]) : "—"}
                      </Text>
                      <Text style={styles.colScore}>
                        {item.score ?? "—"}
                      </Text>
                      <Text style={styles.colDocs}>{item.documents.length}</Text>
                    </View>
                    {item.documents.length > 0 && (
                      <View style={styles.docsBlock}>
                        {item.documents.map((doc, index) => (
                          <View key={index} style={styles.docLine}>
                            <Text style={styles.docBullet}>•</Text>
                            <Text>
                              {getLocalizedText(doc.title, lang)}
                              {"  "}
                              <Text style={{ color: "#9ca3af" }}>
                                {doc.documentType === "external_url"
                                  ? lang === "th" ? "ลิงก์ภายนอก" : "external link"
                                  : (doc.fileType ?? "PDF").toUpperCase()}
                              </Text>
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </View>
          );
        })}

        <View style={styles.footer} fixed>
          <Text>
            {lang === "th"
              ? "เอกสารนี้สร้างโดยระบบอัตโนมัติ — ตรวจสอบข้อมูลต้นทางที่เว็บไซต์หน่วยงาน"
              : "Auto-generated — verify against the source website"}
          </Text>
          <Text style={{ fontFamily: "Helvetica" }}>
            ITA-Report-{year} · {bhYear}
          </Text>
        </View>
      </Page>
    </Document>
  );
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawYear = searchParams.get("year");
    const lang = searchParams.get("lang") === "en" ? "en" : "th";

    // Validate an explicit ?year= before touching the data (400 on garbage).
    let requestedYear: number | null = null;
    if (rawYear !== null) {
      requestedYear = Number.parseInt(rawYear, 10);
      if (!Number.isInteger(requestedYear)) {
        return NextResponse.json(
          { error: `Invalid year — expected a fiscal year such as 2569` },
          { status: 400 },
        );
      }
    }

    const evaluation = await getItaYearEvaluation(requestedYear ?? 0);
    if (!evaluation) {
      return NextResponse.json(
        {
          error:
            rawYear === null
              ? "No ITA evaluation data available (database required)"
              : `No ITA evaluation data for fiscal year ${rawYear}`,
        },
        { status: 404 },
      );
    }

    // Resolve the requested year — an explicit ?year= must exist in the
    // data, otherwise fall back to the newest available year.
    const year =
      requestedYear !== null && evaluation.years.includes(requestedYear)
        ? requestedYear
        : evaluation.years[0];

    const pdfBuffer = await renderToBuffer(
      createReportElement({
        lang,
        year,
        evaluation,
        generatedAt: new Date(),
      }),
    );

    // Leave an audit trail of every generated report (docs/update/1.md §3).
    // Best-effort — a failed insert must not break the download.
    try {
      if (process.env.DATABASE_URL) {
        await getDb()
          .insert(generatedPdfLogs)
          .values({
            reportType: "oit_summary",
            fiscalYear: year,
            pdfUrl: `/api/reports/ita-pdf?year=${year}&lang=${lang}`,
          });
      }
    } catch (error) {
      console.error("generated_pdf_logs insert failed:", error);
    }

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="ITA-Report-${year}.pdf"`,
        "Cache-Control": "private, no-store",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("GET /api/reports/ita-pdf error:", error);
    return NextResponse.json(
      { error: "Failed to generate the ITA report PDF" },
      { status: 500 },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
