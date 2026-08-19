"use client";

import { Stamp, FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import { useEServiceData } from "./useEServiceData";
import { EServicePageLayout, PAGE_TH } from "./EServicePageLayout";
import { WorkflowProgress } from "./WorkflowProgress";

// ---------------------------------------------------------------------------
// Types & constants
// ---------------------------------------------------------------------------

export interface LicenseApplication {
  id: number;
  applicationCode: string;
  applicantId: string;
  businessType: string;
  attachedDocUrls: string[];
  currentWorkflowStep: number;
  status: string;
  createdAt: string;
}

const BUSINESS_TYPE_LABELS: Record<string, { th: string; en: string }> = {
  DANGEROUS: { th: "อันตรายต่อสุขภาพ", en: "Dangerous to health" },
  HEALTH: { th: "สาธารณสุข", en: "Public health" },
  PLACE_OF_SERVICE: { th: "สถานบริการ", en: "Place of service" },
};

const WORKFLOW_STEPS = [
  { th: "เจ้าหน้าที่ตรวจสอบเอกสาร", en: "Officer review" },
  { th: "ผู้อำนวยการกองอนุญาต", en: "Director approval" },
  { th: "ปลัดเทศบาลอนุมัติ", en: "Coordinator approval" },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function LicenseServicePage({ lang }: { lang: "th" | "en" }) {
  const { data: apps, loading, error, refresh } = useEServiceData<LicenseApplication>("/api/v1/licenses");
  const t = lang === "th"
    ? { title: "ใบอนุญาตประกอบกิจการ", subtitle: "ยื่นและติดตามใบอนุญาตประกอบกิจการที่เป็นอันตรายต่อสุขภาพ", empty: "ยังไม่มีคำขอใบอนุญาต", docs: "เอกสารแนบ", submitted: "ยื่นแล้ว", inProgress: "กำลังดำเนินการ", approved: "อนุมัติแล้ว", rejected: "ไม่อนุมัติ" }
    : { title: "Business Licensing", subtitle: "Apply for and track hazardous business and venue licenses", empty: "No license applications yet", docs: "Attached docs", submitted: "Submitted", inProgress: "In progress", approved: "Approved", rejected: "Rejected" };

  const statusLabel = (s: string) => ({ SUBMITTED: t.submitted, IN_PROGRESS: t.inProgress, APPROVED: t.approved, REJECTED: t.rejected }[s] || s);

  return (
    <EServicePageLayout
      title={t.title}
      subtitle={t.subtitle}
      emptyIcon={Stamp}
      loading={loading}
      error={error}
      data={apps}
      emptyMessage={t.empty}
      onRefresh={refresh}
      t={PAGE_TH}
    >
      <div className="space-y-4">
        {apps.map((a) => (
          <Card key={a.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="flex items-center justify-between border-b bg-muted/20 px-5 py-3">
                <div className="flex items-center gap-3">
                  <Stamp className="size-5 text-primary" />
                  <div>
                    <p className="font-heading font-bold">{a.applicationCode}</p>
                    <p className="text-xs text-muted-foreground">
                      {BUSINESS_TYPE_LABELS[a.businessType]?.[lang] || a.businessType}
                    </p>
                  </div>
                </div>
                <Badge variant={a.status === "APPROVED" ? "default" : a.status === "REJECTED" ? "destructive" : "secondary"}>
                  {statusLabel(a.status)}
                </Badge>
              </div>

              <div className="px-5 py-4">
                <WorkflowProgress
                  steps={WORKFLOW_STEPS}
                  currentStep={a.currentWorkflowStep}
                  approved={a.status === "APPROVED"}
                  lang={lang}
                />
              </div>

              <div className="flex items-center gap-4 border-t bg-muted/10 px-5 py-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><FileText className="size-3" /> {t.docs}: {a.attachedDocUrls.length}</span>
                <span>{new Date(a.createdAt).toLocaleDateString(lang === "th" ? "th-TH" : "en-US")}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </EServicePageLayout>
  );
}
