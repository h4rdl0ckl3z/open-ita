"use client";

import { Landmark } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import { useEServiceData } from "./useEServiceData";
import { EServicePageLayout, PAGE_TH } from "./EServicePageLayout";
import { WorkflowProgress } from "./WorkflowProgress";

// ---------------------------------------------------------------------------
// Types & constants
// ---------------------------------------------------------------------------

export interface BuildingPermit {
  id: number;
  permitTrackingCode: string;
  applicantId: string;
  blueprintFileUrls: string[];
  currentWorkflowStep: number;
  status: string;
  createdAt: string;
}

const WORKFLOW_STEPS = [
  { th: "เจ้าหน้าที่ฝ่ายโยธาตรวจสอบ", en: "Officer review" },
  { th: "วิศวกรลงนาม PKI", en: "Engineer PKI sign" },
  { th: "ผู้อำนวยการอนุมัติ", en: "Director approval" },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PermitServicePage({ lang }: { lang: "th" | "en" }) {
  const { data: permits, loading, error, refresh } = useEServiceData<BuildingPermit>("/api/v1/permits");
  const t = lang === "th"
    ? { title: "ใบอนุญาตก่อสร้าง/ดัดแปลงอาคาร", subtitle: "ติดตามสถานะใบอนุญาตก่อสร้างและลายเซ็นดิจิทัล", empty: "ยังไม่มีคำขอใบอนุญาต", trackCode: "รหัสติดตาม", workflow: "สถานะ workflow", files: "ไฟล์แบบแปลน", submitted: "ยื่นแล้ว", inProgress: "กำลังดำเนินการ", approved: "อนุมัติแล้ว", rejected: "ไม่อนุมัติ" }
    : { title: "Building Permit", subtitle: "Track building permit approval and digital signatures", empty: "No building permit applications yet", trackCode: "Tracking code", workflow: "Workflow status", files: "Blueprint files", submitted: "Submitted", inProgress: "In progress", approved: "Approved", rejected: "Rejected" };

  const statusLabel = (s: string) => ({ SUBMITTED: t.submitted, IN_PROGRESS: t.inProgress, APPROVED: t.approved, REJECTED: t.rejected }[s] || s);

  return (
    <EServicePageLayout
      title={t.title}
      subtitle={t.subtitle}
      emptyIcon={Landmark}
      loading={loading}
      error={error}
      data={permits}
      emptyMessage={t.empty}
      onRefresh={refresh}
      t={PAGE_TH}
    >
      <div className="space-y-4">
        {permits.map((p) => (
          <Card key={p.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="flex items-center justify-between border-b bg-muted/20 px-5 py-3">
                <div className="flex items-center gap-3">
                  <Landmark className="size-5 text-primary" />
                  <div>
                    <p className="font-heading font-bold">{p.permitTrackingCode}</p>
                    <p className="text-xs text-muted-foreground">{t.trackCode}</p>
                  </div>
                </div>
                <Badge variant={p.status === "APPROVED" ? "default" : p.status === "REJECTED" ? "destructive" : "secondary"}>
                  {statusLabel(p.status)}
                </Badge>
              </div>

              <div className="px-5 py-4">
                <p className="mb-3 text-xs font-medium text-muted-foreground">{t.workflow}</p>
                <WorkflowProgress
                  steps={WORKFLOW_STEPS}
                  currentStep={p.currentWorkflowStep}
                  approved={p.status === "APPROVED"}
                  lang={lang}
                />
              </div>

              <div className="flex items-center gap-4 border-t bg-muted/10 px-5 py-2 text-xs text-muted-foreground">
                <span>{t.files}: {p.blueprintFileUrls.length}</span>
                <span>{new Date(p.createdAt).toLocaleDateString(lang === "th" ? "th-TH" : "en-US")}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </EServicePageLayout>
  );
}
