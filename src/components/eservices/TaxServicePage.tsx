"use client";

import {
  ReceiptText,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { useEServiceData } from "./useEServiceData";
import {
  EServicePageLayout,
  PAGE_TH,
  PAGE_EN,
} from "./EServicePageLayout";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TaxAssessment {
  id: number;
  taxPayerNationalId: string;
  taxType: string;
  assessmentYear: number;
  amountInSatang: number;
  status: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TAX_TYPE_LABELS: Record<string, { th: string; en: string }> = {
  LAND_BUILDING: { th: "ภาษีที่ดินและสิ่งปลูกสร้าง", en: "Land & Building Tax" },
  SIGN: { th: "ภาษีป้าย", en: "Sign Tax" },
  WASTE: { th: "ค่าธรรมเนียมขยะ", en: "Waste Fee" },
};

const STATUS_CONFIG: Record<string, { color: string; icon: typeof CheckCircle2 }> = {
  PAID: { color: "text-emerald-600 dark:text-emerald-400", icon: CheckCircle2 },
  UNPAID: { color: "text-amber-600 dark:text-amber-400", icon: Clock },
  EXPIRED: { color: "text-red-600 dark:text-red-400", icon: AlertTriangle },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TaxServicePage({ lang }: { lang: "th" | "en" }) {
  const { data: assessments, loading, error, refresh } = useEServiceData<TaxAssessment>("/api/v1/tax/assessments");
  const t = lang === "th"
    ? { ...PAGE_TH, title: "การประเมินภาษี", subtitle: "รายการประเมินภาษีท้องถิ่นของท่าน", empty: "ยังไม่มีรายการประเมินภาษี", pay: "ชำระเงิน", paid: "ชำระแล้ว", unpaid: "ยังไม่ชำระ", year: "ปีภาษี", amount: "จำนวนเงิน", taxType: "ประเภทภาษี", status: "สถานะ", created: "วันที่สร้าง", nationalId: "เลขประจำตัวผู้เสียภาษี" }
    : { ...PAGE_EN, title: "Tax Assessments", subtitle: "Your local tax assessment records", empty: "No tax assessments yet", pay: "Pay", paid: "Paid", unpaid: "Unpaid", year: "Year", amount: "Amount", taxType: "Tax type", status: "Status", created: "Created", nationalId: "National ID" };

  const formatBaht = (satang: number) => {
    const baht = satang / 100;
    return baht.toLocaleString(lang === "th" ? "th-TH" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><ReceiptText className="size-5" /></span>
            <div>
              <p className="text-2xl font-bold tabular-nums">{assessments.length}</p>
              <p className="text-xs text-muted-foreground">{lang === "th" ? "รายการทั้งหมด" : "Total"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600"><CheckCircle2 className="size-5" /></span>
            <div>
              <p className="text-2xl font-bold tabular-nums text-emerald-600">{assessments.filter((a) => a.status === "PAID").length}</p>
              <p className="text-xs text-muted-foreground">{t.paid}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600"><Clock className="size-5" /></span>
            <div>
              <p className="text-2xl font-bold tabular-nums text-amber-600">{assessments.filter((a) => a.status === "UNPAID").length}</p>
              <p className="text-xs text-muted-foreground">{t.unpaid}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data table with shared layout */}
      <EServicePageLayout
        title={t.title}
        subtitle={t.subtitle}
        emptyIcon={ReceiptText}
        loading={loading}
        error={error}
        data={assessments}
        emptyMessage={t.empty}
        onRefresh={refresh}
        t={PAGE_TH}
      >
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">{t.nationalId}</th>
                <th className="px-4 py-3">{t.taxType}</th>
                <th className="px-4 py-3">{t.year}</th>
                <th className="px-4 py-3 text-right">{t.amount}</th>
                <th className="px-4 py-3">{t.status}</th>
                <th className="px-4 py-3">{t.created}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {assessments.map((a) => {
                const cfg = STATUS_CONFIG[a.status] || STATUS_CONFIG.UNPAID;
                const Icon = cfg.icon;
                return (
                  <tr key={a.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs">{a.id}</td>
                    <td className="px-4 py-3 font-mono text-xs">{a.taxPayerNationalId}</td>
                    <td className="px-4 py-3">{TAX_TYPE_LABELS[a.taxType]?.[lang] || a.taxType}</td>
                    <td className="px-4 py-3">{a.assessmentYear}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{formatBaht(a.amountInSatang)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={a.status === "PAID" ? "default" : "secondary"}>
                        <Icon className={`size-3 mr-1 ${cfg.color}`} />
                        {a.status === "PAID" ? t.paid : t.unpaid}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(a.createdAt).toLocaleDateString(lang === "th" ? "th-TH" : "en-US")}
                    </td>
                    <td className="px-4 py-3">
                      {a.status === "UNPAID" && (
                        <Button size="sm" variant="outline" className="rounded-full">
                          <CreditCard className="size-3.5 mr-1" />{t.pay}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </EServicePageLayout>
    </div>
  );
}
