import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Inbox, TriangleAlert, UserRound } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getDictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import { buildMetadata } from "@/lib/seo";
import { authUrl, navUrl } from "@/lib/nav-url";
import {
  fetchMicroserviceList,
  getMicroservice,
  getSessionJwt,
  localize,
  microserviceUrl,
  type Microservice,
  type MicroserviceColumn,
  type MicroserviceListResult,
} from "@/lib/mservices";

type Props = {
  params: Promise<{ lang: Locale; service: string }>;
};

interface DetailUi {
  eyebrow: string;
  signInTitle: string;
  signInDesc: string;
  signInCta: string;
  loadError: string;
  loadHint: string;
  empty: string;
  emptyHint: string;
  back: string;
}

const TH: DetailUi = {
  eyebrow: "บริการอิเล็กทรอนิกส์",
  signInTitle: "กรุณาเข้าสู่ระบบ",
  signInDesc: "เข้าสู่ระบบเพื่อดูข้อมูลคำขอของท่านจากระบบนี้",
  signInCta: "เข้าสู่ระบบ",
  loadError: "ไม่สามารถเชื่อมต่อระบบได้ในขณะนี้",
  loadHint: "กรุณาลองใหม่ในภายหลัง หรือติดต่อหน่วยงาน",
  empty: "ยังไม่มีรายการคำขอ",
  emptyHint: "เมื่อท่านยื่นคำขอผ่านระบบนี้ รายการจะแสดงที่นี่",
  back: "กลับไปหน้ารวมบริการ",
};

const EN: DetailUi = {
  eyebrow: "Electronic services",
  signInTitle: "Sign in required",
  signInDesc: "Sign in to see your requests for this service.",
  signInCta: "Sign in",
  loadError: "Unable to reach the service right now",
  loadHint: "Please try again later or contact the office.",
  empty: "No requests yet",
  emptyHint: "Requests you submit through this service will appear here.",
  back: "Back to all services",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, service } = await params;
  const micro = getMicroservice(service);
  if (!micro) notFound();
  return buildMetadata({
    lang,
    path: `/eservices/microservices/${micro.slug}`,
    title: localize(micro.name, lang),
    description: localize(micro.description, lang),
  });
}

export default async function MicroserviceDetailPage({ params }: Props) {
  const { lang, service } = await params;
  const micro = getMicroservice(service);
  if (!micro) notFound();

  const dict = await getDictionary();
  const ui: DetailUi = lang === "th" ? TH : EN;
  const jwt = await getSessionJwt();
  const result = jwt ? await fetchMicroserviceList(micro, jwt) : null;

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.nav.eservices, href: navUrl("eservices", lang) },
          { label: ui.eyebrow, href: microserviceUrl(lang) },
          { label: localize(micro.name, lang) },
        ]}
        eyebrow={ui.eyebrow}
        title={localize(micro.name, lang)}
        subtitle={localize(micro.description, lang)}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-14 sm:px-6 lg:py-16">
          <Button asChild variant="outline" className="rounded-full">
            <Link href={microserviceUrl(lang)}>
              <ArrowLeft data-icon="inline-start" aria-hidden />
              {ui.back}
            </Link>
          </Button>

          {jwt === null ? (
            <SignedOutCard ui={ui} lang={lang} />
          ) : result === null || !result.ok ? (
            <ErrorCard ui={ui} result={result} />
          ) : !result.data || result.data.length === 0 ? (
            <EmptyCard ui={ui} />
          ) : (
            <RecordsTable micro={micro} rows={result.data} lang={lang} />
          )}
        </div>
      </section>
    </>
  );
}

function SignedOutCard({ ui, lang }: { ui: DetailUi; lang: Locale }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-start gap-3">
          <UserRound className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div>
            <p className="font-heading font-bold text-foreground">{ui.signInTitle}</p>
            <p className="mt-1 text-sm text-muted-foreground">{ui.signInDesc}</p>
          </div>
        </div>
        <Button asChild className="shrink-0 rounded-full">
          <Link href={authUrl(lang, "sign-in")}>{ui.signInCta}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function ErrorCard({ ui, result }: { ui: DetailUi; result: MicroserviceListResult | null }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-start gap-3 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
          <div>
            <p className="font-heading font-bold text-foreground">{ui.loadError}</p>
            <p className="mt-1 text-sm text-muted-foreground">{ui.loadHint}</p>
            {result?.status && (
              <p className="mt-2 text-xs text-muted-foreground">
                HTTP {result.status}
                {result.error ? ` — ${result.error}` : ""}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyCard({ ui }: { ui: DetailUi }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
        <Inbox className="size-8 text-muted-foreground" aria-hidden />
        <p className="font-heading font-bold text-foreground">{ui.empty}</p>
        <p className="text-sm text-muted-foreground">{ui.emptyHint}</p>
      </CardContent>
    </Card>
  );
}

function RecordsTable({
  micro,
  rows,
  lang,
}: {
  micro: Microservice;
  rows: Record<string, unknown>[];
  lang: Locale;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            {micro.columns.map((column) => (
              <th key={column.key} className="px-4 py-3 font-semibold">
                {localize(column.label, lang)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row, i) => (
            <tr key={i}>
              {micro.columns.map((column) => (
                <td key={column.key} className="px-4 py-3 align-middle">
                  {column.key === "status" ? (
                    <StatusBadge value={row[column.key]} />
                  ) : (
                    formatCell(column, row[column.key], lang)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ value }: { value: unknown }) {
  const status = String(value ?? "");
  const variant = statusVariant(status);
  return <Badge variant={variant}>{status || "—"}</Badge>;
}

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  const s = status.toUpperCase();
  if (["APPROVED", "ISSUED", "PAID", "COMPLETED"].includes(s)) return "default";
  if (["REJECTED", "FAILED", "CANCELLED", "CANCELED"].includes(s)) return "destructive";
  if (["PENDING", "SUBMITTED", "IN_REVIEW", "REVIEW", "DRAFT", "PROCESSING"].includes(s)) {
    return "secondary";
  }
  return "outline";
}

function formatCell(column: MicroserviceColumn, value: unknown, lang: string): string {
  if (value === null || value === undefined || value === "") return "—";

  if (column.date && typeof value === "string") {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString(lang === "th" ? "th-TH" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
  }

  if (column.satang && typeof value === "number") {
    const baht = value / 100;
    const formatted = baht.toLocaleString(lang === "th" ? "th-TH" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${formatted} ${lang === "th" ? "บาท" : "THB"}`;
  }

  return String(value);
}
