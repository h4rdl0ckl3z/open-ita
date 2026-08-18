/**
 * OpenITA — Citizen manual (คู่มือประชาชน) helpers (ITA O28).
 *
 * The six required elements (docs/eservices/build_in.md §2–§3) are stored
 * structured on `e_services.manual_detail` (see `CitizenManualDetail`). The
 * helpers here centralize two rules:
 *
 * - `buildCitizenManual()` derives a complete manual from a service's flat
 *   fields (title / steps / processingTime / fees / documents / status /
 *   audience), so legacy rows without `manual_detail` still render one;
 * - `normalizeCitizenManual()` fills any element an admin left blank — first
 *   from the derived fallback, then from explicit defaults. A manual element
 *   can **never** end up blank: fees default to "ไม่มีค่าธรรมเนียมในการขอรับ
 *   บริการ" and documents to "ไม่มีรายการเอกสารหลักฐาน" (the checklist
 *   forbids empty values — docs/eservices/build_in.md §3).
 *
 * Grouped with the other e-service lib helpers (categories, icons).
 */
import type {
  CitizenManualDetail,
  EService,
  EServiceStatus,
  LocalizedText,
} from "@/types/open-ita";

/** Explicit defaults for the elements that must state their own emptiness. */
const NO_FEE: LocalizedText = {
  th: "ไม่มีค่าธรรมเนียมในการขอรับบริการ",
  en: "No service fee is charged",
};

const NO_DOCUMENTS: LocalizedText = {
  th: "ไม่มีรายการเอกสารหลักฐาน",
  en: "No supporting documents required",
};

const DEFAULT_STEP: LocalizedText = {
  th: "ติดต่อเจ้าหน้าที่เพื่อขอรับบริการ",
  en: "Contact staff to request the service",
};

const DEFAULT_DURATION: LocalizedText = {
  th: "ติดต่อเจ้าหน้าที่เพื่อสอบถามระยะเวลาดำเนินการ",
  en: "Contact staff for the processing time",
};

const DEFAULT_CHANNEL: LocalizedText = {
  th: "ยื่นด้วยตนเอง ณ สำนักงานหน่วยงาน หรือติดต่อเจ้าหน้าที่",
  en: "In person at the agency office, or contact staff",
};

const DEFAULT_SERVICE_NAME: LocalizedText = {
  th: "บริการของหน่วยงาน",
  en: "Agency service",
};

/** True when a localized text is blank on both languages. */
function isBlank(text: LocalizedText | null | undefined): boolean {
  return !text || (!text.th.trim() && !text.en.trim());
}

/** True when a localized list has no non-blank entry. */
function isEmptyList(list: LocalizedText[] | null | undefined): boolean {
  return !list || list.length === 0 || list.every(isBlank);
}

/** Delivery channels derived from the service's status (fallback only). */
function channelsFromStatus(status: EServiceStatus): LocalizedText[] {
  const online: LocalizedText = {
    th: "ช่องทางออนไลน์ — ผ่านเว็บไซต์ของหน่วยงาน",
    en: "Online — via the agency website",
  };
  const inPerson: LocalizedText = {
    th: "ยื่นด้วยตนเอง ณ สำนักงานหน่วยงาน",
    en: "In person at the agency office",
  };
  switch (status) {
    case "online":
      return [online];
    case "inperson":
      return [inPerson];
    case "hybrid":
      return [online, inPerson];
  }
}

/** The flat fields used to derive a manual for legacy rows. */
export type CitizenManualSource = Pick<
  EService,
  | "title"
  | "steps"
  | "processingTime"
  | "fees"
  | "documents"
  | "status"
  | "audience"
>;

/**
 * Derive a complete 6-element citizen manual from a service's flat fields.
 * Steps become "title — desc" lines, documents drop the "—" placeholder, and
 * channels come from the delivery status. The result is then normalized so
 * nothing is left blank.
 */
export function buildCitizenManual(
  source: CitizenManualSource,
): CitizenManualDetail {
  const steps = source.steps
    .map((step) => {
      const title = step.title.th.trim() || step.title.en.trim();
      const desc = step.desc.th.trim() || step.desc.en.trim();
      if (title && desc) return { th: title, en: desc };
      return title ? step.title : step.desc;
    })
    .filter((step) => step.th.trim() || step.en.trim());

  const documents = source.documents.filter(
    (doc) => (doc.th.trim() && doc.th.trim() !== "—") || (doc.en.trim() && doc.en.trim() !== "—"),
  );

  return normalizeCitizenManual(
    {
      serviceName: source.title,
      processSteps: steps,
      duration: source.processingTime,
      channels: channelsFromStatus(source.status),
      feeInfo: source.fees,
      requiredDocuments: documents,
    },
    null,
  );
}

/**
 * Return a complete, non-blank 6-element manual. `manual` (the admin-edited
 * structured value) wins per element; blank elements fall back to `fallback`
 * (a derived manual), then to the explicit defaults. The result always has
 * all six elements populated — the ITA O28 no-blank rule.
 */
export function normalizeCitizenManual(
  manual: CitizenManualDetail | null | undefined,
  fallback: CitizenManualDetail | null,
): CitizenManualDetail {
  const base = fallback ?? {
    serviceName: DEFAULT_SERVICE_NAME,
    processSteps: [DEFAULT_STEP],
    duration: DEFAULT_DURATION,
    channels: [DEFAULT_CHANNEL],
    feeInfo: NO_FEE,
    requiredDocuments: [NO_DOCUMENTS],
  };

  return {
    serviceName: isBlank(manual?.serviceName)
      ? base.serviceName
      : manual!.serviceName,
    processSteps: isEmptyList(manual?.processSteps)
      ? base.processSteps
      : manual!.processSteps,
    duration: isBlank(manual?.duration) ? base.duration : manual!.duration,
    channels: isEmptyList(manual?.channels)
      ? base.channels
      : manual!.channels,
    feeInfo: isBlank(manual?.feeInfo) ? base.feeInfo : manual!.feeInfo,
    requiredDocuments: isEmptyList(manual?.requiredDocuments)
      ? base.requiredDocuments
      : manual!.requiredDocuments,
  };
}

/**
 * The manual a service renders on the public pages: its structured
 * `manual_detail` when present, otherwise derived from the flat fields and
 * normalized (never blank).
 */
export function getCitizenManual(service: EService): CitizenManualDetail {
  if (service.manualDetail) {
    return normalizeCitizenManual(service.manualDetail, null);
  }
  return buildCitizenManual(service);
}
