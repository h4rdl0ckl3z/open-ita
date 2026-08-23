import type { Metadata } from "next";
import { Activity } from "lucide-react";

import { HealthDashboard } from "@/components/admin/HealthDashboard";
import { getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLocale();
  const title =
    lang === "th" ? "สถานะระบบบริการ (e-Services)" : "e-Service System Health";
  const description =
    lang === "th"
      ? "ตรวจสอบสถานะการทำงานของระบบบริการทั้ง 5 ตัวแบบเรียลไทม์"
      : "Live health status of all 5 backend e-service systems";
  return buildMetadata({ lang, path: "admin/health", title, description });
}

/**
 * Admin health dashboard — shows live status, response times, and uptime
 * for all 5 e-service systems (e-Tax, e-Building, e-Licensing, e-Certificate,
 * e-Chat). Data is fetched from `/api/eservice-health` with client-side
 * polling every 15 seconds.
 */
export default async function AdminHealthPage() {
  const lang = await getLocale();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {lang === "th" ? "ตรวจสอบระบบ" : "System Health"}
      </p>
      <h1 className="mt-3 flex items-center gap-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        <Activity className="size-7 text-primary" aria-hidden />
        {lang === "th"
          ? "สถานะระบบบริการ"
          : "e-Service System Health"}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {lang === "th"
          ? "ตรวจสอบสถานะการทำงานของระบบบริการทั้ง 5 ตัวแบบเรียลไทม์ พร้อมเวลาตอบสนองและประวัติความผิดพลาด"
          : "Live health status of all 5 built-in e-service systems with response times and failure history"}
      </p>

      <div className="mt-8">
        <HealthDashboard lang={lang} />
      </div>
    </div>
  );
}
