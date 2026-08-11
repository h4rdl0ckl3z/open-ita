/**
 * OpenITA — Core domain models.
 * Aligned with the NACC Integrity and Transparency Assessment (ITA) indicators O1–O41.
 */

/** A string that has both Thai and English variants. */
export type LocalizedText = {
  th: string;
  en: string;
};

/** Document categories mapped to the ITA indicator bands. */
export type ItaCategory = "policy" | "procurement" | "hr" | "budget";

/** Publication readiness of an ITA disclosure. */
export type ItaStatus = "published" | "preparing" | "pending";

/** ITA indicator group — mirrors the O1–O41 bands defined by the NACC. */
export type ItaGroup = "basic" | "procurement" | "hr" | "integrity";

export interface ItaDocument {
  id: string;
  /** e.g. "O1", "O14", "O36" */
  itaCode: string;
  title: LocalizedText;
  category: ItaCategory;
  fileUrl: string;
  fileSize: string;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
  downloadCount: number;
}

export interface NewsItem {
  id: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  /** Full article body, paragraphs separated by blank lines. */
  body: LocalizedText;
  category: LocalizedText;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
}

export interface ItaIndicator {
  code: string;
  title: LocalizedText;
  group: ItaGroup;
  status: ItaStatus;
  /** 0–100 disclosure completeness score. */
  score: number;
}

/** Annual ITA assessment report, archived by Buddhist Era fiscal year. */
export interface ArchiveReport {
  id: string;
  /** Buddhist Era fiscal year, e.g. 2569 (= CE 2026). */
  fiscalYear: number;
  title: LocalizedText;
  fileUrl: string;
  fileSize: string;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
  /** 0–100 transparency score for that year. */
  score: number;
}

export interface OrgStats {
  indicatorsTotal: number;
  documentsTotal: number;
  downloadsTotal: number;
  /** Latest ITA transparency score (0–100). */
  transparencyScore: number;
}

/** e-Service groups per the LAO e-Service menu structure. */
export type EServiceCategory = "citizen" | "business" | "tracking";

/** Delivery channel of an e-service (drives the status badge). */
export type EServiceStatus = "online" | "inperson" | "hybrid";

export interface EServiceStep {
  title: LocalizedText;
  desc: LocalizedText;
}

/** A public e-service offered on the portal (LAO menu structure). */
export interface EService {
  id: string;
  /** URL slug, e.g. "tax-payment". */
  slug: string;
  title: LocalizedText;
  /** One-line summary used on cards and previews. */
  shortDesc: LocalizedText;
  /** Longer introduction shown on the detail page. */
  description: LocalizedText;
  category: EServiceCategory;
  status: EServiceStatus;
  /** Target audience, e.g. citizens or businesses. */
  audience: LocalizedText;
  fees: LocalizedText;
  processingTime: LocalizedText;
  prerequisites: LocalizedText[];
  steps: EServiceStep[];
  /** Documents the applicant should prepare. */
  documents: LocalizedText[];
  /** Supports national digital ID (ThaID) sign-in. */
  thaId: boolean;
}
