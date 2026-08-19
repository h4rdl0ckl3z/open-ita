import "server-only";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";

// Generated client from clients/open-ita (open-ita-eservices) — typed SDK
// functions + the fetch client factory. Each catalog page calls a service's
// list endpoint through these functions, forwarding the signed-in user's
// session JWT (issued by this portal's Better Auth JWT plugin, fetched via
// `auth.api.getToken()`) as `Authorization: Bearer <jwt>`.
import {
  createClient,
  getApiV1Certificates,
  getApiV1Licenses,
  getApiV1Permits,
  getApiV1TaxAssessments,
} from "open-ita-client";

/**
 * OpenITA — microservice catalog helpers (server-only).
 *
 * The four backend microservices (e-Tax, e-Building, e-Licensing,
 * e-Certificate) each expose an authenticated list endpoint. The catalog
 * pages under `src/app/[lang]/(site)/eservices/microservices/` call these
 * endpoints server-side via the generated `open-ita-client` SDK, forwarding
 * the session JWT as the Bearer token. That is the exact token the
 * microservices' `authGuard` verifies against this portal's JWKS
 * (issuer/audience = MAIN_PORTAL_URL).
 */

export type MicroserviceSlug = "tax" | "permits" | "licenses" | "certificates" | "chat";

export interface LocalizedLabel {
  th: string;
  en: string;
}

export interface MicroserviceColumn {
  /** Row field name returned by the microservice list endpoint. */
  key: string;
  label: LocalizedLabel;
  /** Value is an ISO timestamp — render as a localized date. */
  date?: boolean;
  /** Monetary amount stored in satang — divide by 100. */
  satang?: boolean;
}

export interface Microservice {
  slug: MicroserviceSlug;
  name: LocalizedLabel;
  description: LocalizedLabel;
  /** Env var holding the service base URL (see .env.example). */
  envVar: string;
  defaultBaseUrl: string;
  /** Authenticated GET endpoint returning `{ success, data: T[] }`. */
  listPath: string;
  columns: MicroserviceColumn[];
}

export const MICROSERVICES: Microservice[] = [
  {
    slug: "tax",
    name: { th: "ชำระภาษีออนไลน์ (e-Tax)", en: "Online Tax Payment (e-Tax)" },
    description: {
      th: "ตรวจสอบรายการประเมินภาษีที่ดินและสิ่งปลูกสร้าง ภาษีป้าย และชำระภาษีผ่านระบบ e-Payment",
      en: "Review land & building and sign tax assessments, then pay through e-Payment",
    },
    envVar: "TAX_SERVICE_URL",
    defaultBaseUrl: "http://localhost:4001",
    listPath: "/api/v1/tax/assessments",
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
    envVar: "BUILDING_SERVICE_URL",
    defaultBaseUrl: "http://localhost:4002",
    listPath: "/api/v1/permits",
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
    envVar: "LICENSING_SERVICE_URL",
    defaultBaseUrl: "http://localhost:4003",
    listPath: "/api/v1/licenses",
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
    envVar: "CERTIFICATE_SERVICE_URL",
    defaultBaseUrl: "http://localhost:4004",
    listPath: "/api/v1/certificates",
    columns: [
      { key: "requestCode", label: { th: "รหัสคำขอ", en: "Request code" } },
      { key: "certificateType", label: { th: "ประเภทหนังสือรับรอง", en: "Certificate type" } },
      { key: "status", label: { th: "สถานะ", en: "Status" } },
      { key: "issuedAt", label: { th: "วันที่ออก", en: "Issued" }, date: true },
    ],
  },
  {
    slug: "chat",
    name: { th: "แชท Q&A (e-Chat)", en: "Chat Q&A (e-Chat)" },
    description: {
      th: "บริการแชท Q&A แบบ two-way สำหรับประชาชนและเจ้าหน้าที่",
      en: "Two-way Q&A chat service for citizens and staff",
    },
    envVar: "CHAT_SERVICE_URL",
    defaultBaseUrl: "http://localhost:4005",
    listPath: "/api/v1/chat/sessions",
    columns: [],
  },
];

export function getMicroservice(slug: string): Microservice | undefined {
  return MICROSERVICES.find((m) => m.slug === slug);
}

export function microserviceBaseUrl(service: Microservice): string {
  return process.env[service.envVar] || service.defaultBaseUrl;
}

/** Locale-prefixed catalog/detail URL, e.g. /th/eservices/microservices/tax. */
export function microserviceUrl(lang: string, slug?: MicroserviceSlug): string {
  return `/${lang}/eservices/microservices${slug ? `/${slug}` : ""}`;
}

export interface MicroserviceListResult {
  ok: boolean;
  status?: number;
  data?: Record<string, unknown>[];
  error?: string;
}

/** List endpoint envelope — every microservice returns `{ success, data }`. */
interface ListEnvelope {
  success?: boolean;
  data?: unknown[];
}

/** Shape shared by every generated list SDK call. */
interface ListCallResult {
  response?: Response;
  data?: unknown;
  error?: unknown;
}

/** Generated list SDK function per service slug. */
type ListSdk = (options: { client: ReturnType<typeof createClient> }) => Promise<ListCallResult>;

const LIST_SDK_BY_SLUG: Partial<Record<MicroserviceSlug, ListSdk>> = {
  tax: getApiV1TaxAssessments,
  permits: getApiV1Permits,
  licenses: getApiV1Licenses,
  certificates: getApiV1Certificates,
  // chat-service has no generated list SDK yet — health checks still work
};

/**
 * Fetch a microservice list endpoint via the generated `open-ita-client`
 * SDK, forwarding the session JWT as the Bearer token.
 */
export async function fetchMicroserviceList(
  service: Microservice,
  jwt: string,
): Promise<MicroserviceListResult> {
  try {
    // createClient's own typing validates baseUrl/auth against the client config.
    const client = createClient({
      baseUrl: microserviceBaseUrl(service),
      auth: () => jwt,
    });

    const sdkFn = LIST_SDK_BY_SLUG[service.slug];
    if (!sdkFn) {
      return { ok: false, error: `No list SDK for service: ${service.slug}` };
    }
    const result = await sdkFn({ client });

    const response = result.response;
    if (!response?.ok) {
      const error =
        typeof result.error === "string"
          ? result.error
          : result.error
            ? JSON.stringify(result.error)
            : `HTTP ${response?.status ?? "error"}`;
      return { ok: false, status: response?.status, error };
    }

    const envelope = result.data as ListEnvelope | undefined;
    const rows = Array.isArray(envelope?.data) ? envelope.data : [];
    return { ok: true, status: response?.status, data: rows as Record<string, unknown>[] };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unknown client error",
    };
  }
}

/**
 * The signed-in user's session JWT for the current request — forwarded to
 * the microservices as the Bearer token. `null` when not signed in.
 */
export async function getSessionJwt(): Promise<string | null> {
  try {
    const result = await auth.api.getToken({ headers: await headers() });
    return result?.token ?? null;
  } catch {
    // No active session — getToken throws instead of returning null.
    return null;
  }
}

/** Pick the localized label for the active locale. */
export function localize(label: LocalizedLabel, lang: string): string {
  return label[lang === "th" ? "th" : "en"];
}
