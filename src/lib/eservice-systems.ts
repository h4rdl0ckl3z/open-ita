/**
 * OpenITA — e-Service system catalog helpers (server-only).
 *
 * All e-services are now built into the portal. This module provides
 * metadata and data-fetching helpers for the catalog pages, using
 * the portal's own API routes (/api/v1/*).
 */
import { headers } from "next/headers";

import { auth } from "@/lib/auth";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type EServiceSystemSlug = "tax" | "permits" | "licenses" | "certificates";

export interface LocalizedLabel {
  th: string;
  en: string;
}

export interface EServiceSystemColumn {
  key: string;
  label: LocalizedLabel;
  date?: boolean;
  satang?: boolean;
}

export interface EServiceSystem {
  slug: EServiceSystemSlug;
  name: LocalizedLabel;
  description: LocalizedLabel;
  /** Base URL path for this service's API routes. */
  apiPath: string;
  columns: EServiceSystemColumn[];
}

// ---------------------------------------------------------------------------
// Catalog — metadata for each e-service system
// ---------------------------------------------------------------------------

export const ESERVICE_SYSTEMS: EServiceSystem[] = [
  {
    slug: "tax",
    name: { th: "ชำระภาษีออนไลน์ (e-Tax)", en: "Online Tax Payment (e-Tax)" },
    description: {
      th: "ตรวจสอบรายการประเมินภาษีที่ดินและสิ่งปลูกสร้าง ภาษีป้าย และชำระภาษีผ่านระบบ e-Payment",
      en: "Review land & building and sign tax assessments, then pay through e-Payment",
    },
    apiPath: "/api/v1/tax",
    columns: [
      { key: "id", label: { th: "เลขที่รายการ", en: "ID" } },
      { key: "taxType", label: { th: "ประเภทภาษี", en: "Tax type" } },
      { key: "assessmentYear", label: { th: "ปีภาษี", en: "Year" } },
      { key: "amountInSatang", label: { th: "จำนวนเงิน", en: "Amount" }, satang: true },
      { key: "status", label: { th: "สถานะ", en: "Status" } },
      { key: "createdAt", label: { th: "วันที่บันทึก", en: "Created" }, date: true },
    ],
  },
  {
    slug: "permits",
    name: { th: "ใบอนุญาตก่อสร้าง/ดัดแปลงอาคาร (e-Building)", en: "Building Permit (e-Building)" },
    description: {
      th: "ยื่นคำขอใบอนุญาตก่อสร้าง/ดัดแปลงอาคารพร้อมแบบแปลน และติดตามสถานะการอนุมัติ",
      en: "Submit building permit applications with blueprints and track approvals",
    },
    apiPath: "/api/v1/permits",
    columns: [
      { key: "permitTrackingCode", label: { th: "รหัสติดตาม", en: "Tracking code" } },
      { key: "currentWorkflowStep", label: { th: "ขั้นตอน", en: "Step" } },
      { key: "status", label: { th: "สถานะ", en: "Status" } },
      { key: "createdAt", label: { th: "วันที่ยื่น", en: "Submitted" }, date: true },
    ],
  },
  {
    slug: "licenses",
    name: { th: "ใบอนุญาตประกอบกิจการ (e-Licensing)", en: "Business Licensing (e-Licensing)" },
    description: {
      th: "ยื่นคำขอใบอนุญาตประกอบกิจการที่เป็นอันตรายต่อสุขภาพ/สถานบริการ พร้อมเอกสารแนบ",
      en: "Apply for hazardous-business and venue licenses with attachments",
    },
    apiPath: "/api/v1/licenses",
    columns: [
      { key: "applicationCode", label: { th: "รหัสคำขอ", en: "Application code" } },
      { key: "businessType", label: { th: "ประเภทกิจการ", en: "Business type" } },
      { key: "currentWorkflowStep", label: { th: "ขั้นตอน", en: "Step" } },
      { key: "status", label: { th: "สถานะ", en: "Status" } },
      { key: "createdAt", label: { th: "วันที่ยื่น", en: "Submitted" }, date: true },
    ],
  },
  {
    slug: "certificates",
    name: { th: "หนังสือรับรองอิเล็กทรอนิกส์ (e-Certificate)", en: "Electronic Certificate (e-Certificate)" },
    description: {
      th: "ขอหนังสือรับรอง/เอกสารอิเล็กทรอนิกส์ พร้อม e-Watermark และลายเซ็นดิจิทัล",
      en: "Request electronic certificates with e-Watermark and digital signatures",
    },
    apiPath: "/api/v1/certificates",
    columns: [
      { key: "requestCode", label: { th: "รหัสคำขอ", en: "Request code" } },
      { key: "certificateType", label: { th: "ประเภทหนังสือรับรอง", en: "Certificate type" } },
      { key: "status", label: { th: "สถานะ", en: "Status" } },
      { key: "issuedAt", label: { th: "วันที่ออก", en: "Issued" }, date: true },
    ],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function getEServiceSystem(slug: string): EServiceSystem | undefined {
  return ESERVICE_SYSTEMS.find((s) => s.slug === slug);
}

/** Locale-prefixed catalog/detail URL. */
export function eserviceSystemUrl(lang: string, slug?: EServiceSystemSlug): string {
  return `/${lang}/eservices/systems${slug ? `/${slug}` : ""}`;
}

/** Pick the localized label for the active locale. */
export function localize(label: LocalizedLabel, lang: string): string {
  return label[lang === "th" ? "th" : "en"];
}

// ---------------------------------------------------------------------------
// Data fetching — uses portal's own API routes
// ---------------------------------------------------------------------------

export interface EServiceSystemListResult {
  ok: boolean;
  status?: number;
  data?: Record<string, unknown>[];
  error?: string;
}

/**
 * Fetch e-service data from the portal's built-in API routes.
 * Uses the session JWT for authenticated endpoints.
 */
export async function fetchEServiceSystemList(
  service: EServiceSystem,
  jwt: string,
): Promise<EServiceSystemListResult> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "";
    const res = await fetch(`${baseUrl}${service.apiPath}`, {
      headers: {
        Authorization: `Bearer ${jwt}`,
        "Content-Type": "application/json",
      },
      next: { revalidate: 30 },
    });

    if (!res.ok) {
      return { ok: false, status: res.status, error: `HTTP ${res.status}` };
    }

    const json = await res.json();
    return { ok: true, status: res.status, data: json.data ?? [] };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

/**
 * The signed-in user's session JWT for the current request.
 */
export async function getSessionJwt(): Promise<string | null> {
  try {
    const result = await auth.api.getToken({ headers: await headers() });
    return result?.token ?? null;
  } catch {
    return null;
  }
}
