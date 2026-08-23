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

import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import {
  getBasicEServiceSubmissionById,
  getBasicEServiceSubmissionsForAdmin,
} from "@/lib/data-service";
import { getLocalizedText } from "@/lib/i18n-utils";
import {
  eservicesEn,
  eservicesTh,
  type EServicesDictionary,
} from "@/i18n/dictionaries/eservices";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * `GET /api/admin/eservices/submissions/export?format=csv|pdf&lang=th|en[&id=]`
 * — downloads the basic e-service submissions (with their notification
 * delivery status) as a CSV or PDF for the admin review screen.
 *
 * - `format` — `csv` (default) | `pdf`
 * - `lang` — `th` (default) | `en` for labels
 * - `id` — optional submission id; when present the export contains only that
 *   submission (used by the per-submission detail page's "PDF" button).
 *
 * Admin-only: requires a session with an admin role (same policy as the
 * other admin export endpoints). CSV is UTF-8 with a BOM so Thai text opens
 * correctly in Excel; the PDF uses the bundled Sarabun font (Thai glyphs).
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
    const format = url.searchParams.get("format") === "pdf" ? "pdf" : "csv";
    const rawId = url.searchParams.get("id");

    // Build the label dictionary from the TS module (bilingual exports).
    const dict: EServicesDictionary = lang === "en" ? eservicesEn : eservicesTh;
    const t = dict.admin.basicEServiceSubmissions;

    // Single-submission export (detail page) or the full list.
    let rows: Awaited<ReturnType<typeof getBasicEServiceSubmissionsForAdmin>>;
    if (rawId !== null) {
      const id = Number.parseInt(rawId, 10);
      const dossier = Number.isInteger(id)
        ? await getBasicEServiceSubmissionById(id)
        : null;
      if (!dossier) {
        return NextResponse.json(
          { ok: false, error: "submission not found" },
          { status: 404 },
        );
      }
      rows = [
        {
          submission: dossier.submission,
          service: dossier.service,
          steps: dossier.steps,
          emails: dossier.emails,
          lines: dossier.lines,
        },
      ];
    } else {
      rows = await getBasicEServiceSubmissionsForAdmin();
    }
    if (rows.length === 0) {
      return NextResponse.json(
        { ok: false, error: "no submissions to export" },
        { status: 404 },
      );
    }

    const date = new Date().toISOString().slice(0, 10);
    if (format === "csv") {
      const csv = buildCsv(rows, t, lang);
      return new Response(`\uFEFF${csv}`, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="basic-submissions-${date}.csv"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const pdfBuffer = await renderToBuffer(
      createPdfElement({ lang, rows, t, generatedAt: new Date() }),
    );
    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="basic-submissions-${date}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/admin/eservices/submissions/export error:", error);
    return NextResponse.json(
      { ok: false, error: "export failed" },
      { status: 500 },
    );
  }
}

/* ── CSV ─────────────────────────────────────────────────────────────── */

/** Quote a CSV field (commas / quotes / newlines) and keep values as text. */
function csvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  if (/[\",\r\n]/.test(raw)) {
    return `"${raw.replace(/\"/g, "\"\"")}"`;
  }
  return raw;
}

function buildCsv(
  rows: Awaited<ReturnType<typeof getBasicEServiceSubmissionsForAdmin>>,
  t: EServicesDictionary["admin"]["basicEServiceSubmissions"],
  lang: "th" | "en",
): string {
  const header = [
    t.trackingCol,
    t.serviceCodeCol,
    t.serviceCol,
    t.statusCol,
    t.applicantCol,
    t.phoneCol,
    t.emailLabel,
    t.emailCheckCol,
    t.emailDeliveryCol,
    t.lineDeliveryCol,
    t.submittedCol,
    t.completedCol,
    t.adminResponseCol,
  ]
    .map(csvCell)
    .join(",");

  const lines = rows.map(({ submission, service, emails, lines: lineRows }) => {
    const delivery =
      emails.length > 0
        ? emails.map((email) => t.emailStatuses[email.deliveryStatus]).join("; ")
        : t.emailEmpty;
    const lineDelivery =
      lineRows.length > 0
        ? lineRows
            .map((line) => t.emailStatuses[line.deliveryStatus])
            .join("; ")
        : t.emailEmpty;
    const check = submission.emailCheck
      ? t.emailCheckStatuses[submission.emailCheck.status]
      : "";
    return [
      submission.trackingCode,
      service?.serviceCode ?? "",
      service ? getLocalizedText(service.title, lang) : "",
      t.statuses[submission.status],
      submission.applicantName,
      submission.applicantPhone,
      submission.applicantEmail ?? "",
      check,
      delivery,
      lineDelivery,
      submission.submittedAt.toISOString(),
      submission.completedAt?.toISOString() ?? "",
      submission.adminResponse ?? "",
    ]
      .map(csvCell)
      .join(",");
  });

  return [header, ...lines].join("\r\n");
}

/* ── PDF ────────────────────────────────────────────────────────────── */

// Sarabun ships Thai glyph coverage (Helvetica cannot render Thai) — the
// fonts are bundled in `public/fonts/` so generation never depends on a
// network fetch (same setup as `/api/reports/ita-pdf`).
const FONT_DIR = path.join(process.cwd(), "public", "fonts");
Font.register({
  family: "Sarabun",
  fonts: [
    { src: path.join(FONT_DIR, "Sarabun-Regular.ttf"), fontWeight: 400 },
    { src: path.join(FONT_DIR, "Sarabun-Bold.ttf"), fontWeight: 700 },
  ],
});

const ORG_NAME = {
  th: "องค์การบริหารส่วนตำบลทุ่งสุข",
  en: "Thung Suk Subdistrict Administrative Organization",
} as const;

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 9,
    fontFamily: "Sarabun",
    color: "#1a1a1a",
  },
  header: { borderBottomWidth: 1.5, borderBottomColor: "#b45309", paddingBottom: 10 },
  org: { fontSize: 11, fontWeight: 700, color: "#7c2d12" },
  title: { fontSize: 14, fontWeight: 700, marginTop: 4 },
  subtitle: { fontSize: 8, color: "#6b7280", marginTop: 3 },
  card: {
    marginTop: 14,
    borderWidth: 0.75,
    borderColor: "#d1d5db",
    borderRadius: 4,
    padding: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    borderBottomWidth: 0.75,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 6,
  },
  tracking: { fontSize: 11, fontWeight: 700, color: "#7c2d12", fontFamily: "Helvetica" },
  statusChip: { fontSize: 8, fontWeight: 700, color: "#374151" },
  label: { fontSize: 7, color: "#6b7280", marginTop: 6 },
  value: { fontSize: 9, marginTop: 1 },
  formRow: {
    flexDirection: "row",
    marginTop: 3,
    paddingVertical: 2,
    borderBottomWidth: 0.25,
    borderBottomColor: "#f3f4f6",
  },
  formKey: { width: "34%", color: "#4b5563", paddingRight: 6 },
  formValue: { width: "66%" },
  stepLine: { flexDirection: "row", gap: 4, marginTop: 3, fontSize: 8.5 },
  stepBullet: { width: 6 },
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

function createPdfElement(props: {
  lang: "th" | "en";
  rows: Awaited<ReturnType<typeof getBasicEServiceSubmissionsForAdmin>>;
  t: EServicesDictionary["admin"]["basicEServiceSubmissions"];
  generatedAt: Date;
}): ReactElement<DocumentProps> {
  // Constructed outside the try/catch in GET (the repo's lint rule forbids
  // JSX inside try blocks; React-PDF renders it with its own reconciler).
  return <SubmissionsPdf {...props} />;
}

function SubmissionsPdf({
  lang,
  rows,
  t,
  generatedAt,
}: {
  lang: "th" | "en";
  rows: Awaited<ReturnType<typeof getBasicEServiceSubmissionsForAdmin>>;
  t: EServicesDictionary["admin"]["basicEServiceSubmissions"];
  generatedAt: Date;
}) {
  const isTh = lang === "th";
  const bhYear = new Date().getFullYear() + 543;

  return (
    <Document
      title={`Basic E-Service Submissions ${generatedAt.toISOString().slice(0, 10)}`}
      author={isTh ? ORG_NAME.th : ORG_NAME.en}
      language={lang}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.org}>{isTh ? ORG_NAME.th : ORG_NAME.en}</Text>
          <Text style={styles.title}>
            {isTh
              ? `รายงานคำร้องบริการออนไลน์ (e-Service) — พ.ศ. ${bhYear}`
              : `Basic E-Service Submissions Report — FY ${new Date().getFullYear()}`}
          </Text>
          <Text style={styles.subtitle}>
            {isTh
              ? `สร้างเมื่อ ${generatedAt.toLocaleDateString("th-TH", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })} · ${rows.length} คำร้อง · รวมสถานะการแจ้งผลทางอีเมล`
              : `Generated ${generatedAt.toLocaleDateString("en-US")} · ${rows.length} submissions · with email delivery status`}
          </Text>
        </View>

        {rows.map(({ submission, service, steps, emails, lines }) => {
          const formLabels = new Map(
            (service?.formSchema ?? []).map((field) => [
              field.name,
              getLocalizedText(field.label, lang),
            ]),
          );
          return (
            <View key={submission.id} style={styles.card} wrap={false}>
              <View style={styles.cardHeader}>
                <Text style={styles.tracking}>{submission.trackingCode}</Text>
                <Text style={styles.statusChip}>
                  {t.statuses[submission.status]} · {service?.serviceCode ?? "—"}
                </Text>
              </View>

              <Text style={styles.label}>{t.applicantCol}</Text>
              <Text style={styles.value}>
                {submission.applicantName} · {submission.applicantPhone}
                {submission.applicantEmail
                  ? ` · ${submission.applicantEmail}${
                      submission.emailCheck
                        ? ` (${t.emailCheckStatuses[submission.emailCheck.status]})`
                        : ""
                    }`
                  : ""}
              </Text>

              <Text style={styles.label}>{t.dataCol}</Text>
              {Object.entries(submission.formData).map(([key, value]) => (
                <View key={key} style={styles.formRow}>
                  <Text style={styles.formKey}>
                    {formLabels.get(key) ?? key}
                  </Text>
                  <Text style={styles.formValue}>{String(value ?? "")}</Text>
                </View>
              ))}

              {steps.length > 0 && (
                <>
                  <Text style={styles.label}>{t.stepsLabel}</Text>
                  {steps.map((step) => (
                    <View key={step.id} style={styles.stepLine}>
                      <Text style={styles.stepBullet}>•</Text>
                      <Text>
                        {step.stepOrder}. {getLocalizedText(step.stepName, lang)} —{" "}
                        {t.stepStatuses[step.status]}
                        {step.digitalSignatureHash ? " ✓" : ""}
                      </Text>
                    </View>
                  ))}
                </>
              )}

              {submission.adminResponse && (
                <>
                  <Text style={styles.label}>{t.adminResponseCol}</Text>
                  <Text style={styles.value}>{submission.adminResponse}</Text>
                </>
              )}

              {emails.length > 0 && (
                <>
                  <Text style={styles.label}>{t.emailsLabel}</Text>
                  {emails.map((email, index) => (
                    <View key={index} style={styles.stepLine}>
                      <Text style={styles.stepBullet}>•</Text>
                      <Text>
                        {email.to} — {t.emailStatuses[email.deliveryStatus]} ·{" "}
                        {email.subject}
                      </Text>
                    </View>
                  ))}
                </>
              )}

              {lines.length > 0 && (
                <>
                  <Text style={styles.label}>{t.lineLabel}</Text>
                  {lines.map((line, index) => (
                    <View key={index} style={styles.stepLine}>
                      <Text style={styles.stepBullet}>•</Text>
                      <Text>
                        LINE: {line.to} — {t.emailStatuses[line.deliveryStatus]}
                      </Text>
                    </View>
                  ))}
                </>
              )}
            </View>
          );
        })}

        <View style={styles.footer} fixed>
          <Text>
            {isTh
              ? "เอกสารนี้สร้างโดยระบบอัตโนมัติ — ตรวจสอบข้อมูลต้นทางในระบบ e-Service"
              : "Auto-generated — verify against the e-Service system"}
          </Text>
          <Text style={{ fontFamily: "Helvetica" }}>
            {new Date().toISOString().slice(0, 10)}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
