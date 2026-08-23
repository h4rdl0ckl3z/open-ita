"use client";

import { ShieldCheck, FileText, Fingerprint } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import { useEServiceData } from "./useEServiceData";
import { EServicePageLayout, PAGE_TH } from "./EServicePageLayout";

// ---------------------------------------------------------------------------
// Types & constants
// ---------------------------------------------------------------------------

export interface CertificateRequest {
  id: number;
  requestCode: string;
  requesterId: string;
  certificateType: string;
  status: string;
  issuedPdfUrl: string | null;
  eWatermarkHash: string | null;
  digitalSignatureHash: string | null;
  issuedAt: string | null;
  createdAt: string;
}

const CERT_TYPE_LABELS: Record<string, { th: string; en: string }> = {
  RESIDENCY: { th: "หนังสือรับรองถิ่นที่อยู่", en: "Residency Certificate" },
  INCOME: { th: "หนังสือรับรองรายได้", en: "Income Certificate" },
  MARRIAGE: { th: "หนังสือรับรองการสมรส", en: "Marriage Certificate" },
  BIRTH: { th: "หนังสือรับรองการเกิด", en: "Birth Certificate" },
  STATUS: { th: "หนังสือรับรองสถานะ", en: "Status Certificate" },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CertificateServicePage({ lang }: { lang: "th" | "en" }) {
  const { data: requests, loading, error, refresh } = useEServiceData<CertificateRequest>("/api/v1/certificates");
  const t = lang === "th"
    ? { title: "หนังสือรับรองอิเล็กทรอนิกส์", subtitle: "ยื่นขอหนังสือรับรองและเอกสารอิเล็กทรอนิกส์ พร้อม e-Watermark", empty: "ยังไม่มีคำขอหนังสือรับรอง", status: "สถานะ", created: "วันที่ยื่น", issued: "วันที่ออก", pending: "รอดำเนินการ", issuedLabel: "ออกแล้ว", watermark: "e-Watermark", download: "ดาวน์โหลด" }
    : { title: "Electronic Certificates", subtitle: "Request electronic certificates with e-Watermark and digital signatures", empty: "No certificate requests yet", status: "Status", created: "Created", issued: "Issued at", pending: "Pending", issuedLabel: "Issued", watermark: "e-Watermark", download: "Download" };

  return (
    <EServicePageLayout
      title={t.title}
      subtitle={t.subtitle}
      emptyIcon={ShieldCheck}
      loading={loading}
      error={error}
      data={requests}
      emptyMessage={t.empty}
      onRefresh={refresh}
      t={PAGE_TH}
    >
      <div className="space-y-4">
        {requests.map((r) => (
          <Card key={r.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="flex items-center justify-between border-b bg-muted/20 px-5 py-3">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="size-5 text-primary" />
                  <div>
                    <p className="font-heading font-bold">{r.requestCode}</p>
                    <p className="text-xs text-muted-foreground">
                      {CERT_TYPE_LABELS[r.certificateType]?.[lang] || r.certificateType}
                    </p>
                  </div>
                </div>
                <Badge variant={r.status === "ISSUED" ? "default" : "secondary"}>
                  {r.status === "ISSUED" ? t.issuedLabel : t.pending}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 px-5 py-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-muted-foreground">{t.status}</p>
                  <Badge variant={r.status === "ISSUED" ? "default" : "secondary"} className="mt-1">
                    {r.status === "ISSUED" ? t.issuedLabel : t.pending}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t.created}</p>
                  <p className="mt-1 text-sm">
                    {new Date(r.createdAt).toLocaleDateString(lang === "th" ? "th-TH" : "en-US")}
                  </p>
                </div>
                {r.issuedAt && (
                  <div>
                    <p className="text-xs text-muted-foreground">{t.issued}</p>
                    <p className="mt-1 text-sm">
                      {new Date(r.issuedAt).toLocaleDateString(lang === "th" ? "th-TH" : "en-US")}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-muted-foreground">{t.watermark}</p>
                  <p className="mt-1 flex items-center gap-1 text-sm">
                    <Fingerprint className="size-3.5 text-muted-foreground" />
                    {r.eWatermarkHash ? (
                      <span className="font-mono text-xs">{r.eWatermarkHash.slice(0, 12)}…</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </p>
                </div>
              </div>

              {r.issuedPdfUrl && (
                <div className="border-t bg-muted/10 px-5 py-2">
                  <a href={r.issuedPdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                    <FileText className="size-3.5" />{t.download}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </EServicePageLayout>
  );
}
