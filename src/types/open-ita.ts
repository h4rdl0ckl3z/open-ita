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
  /** Optional downloadable announcement attachment (e.g. a job posting PDF). */
  fileUrl?: string;
  fileSize?: string;
  /**
   * Optional rich media for news items (typically the events category):
   * a cover image shown on cards and as the article hero, a photo gallery,
   * a self-hosted video and/or an embedded YouTube video. All optional —
   * a plain text post needs none of them.
   */
  media?: {
    /** Featured image shown as the card thumbnail and article hero. */
    coverImage?: string;
    /** Photo gallery images rendered on the detail page (lightbox). */
    images?: string[];
    /** Self-hosted video file (mp4/webm) rendered with a <video> player. */
    videoUrl?: string;
    /** YouTube video ID embedded on the detail page (lazy iframe). */
    youtubeId?: string;
  };
  /** Optional structured job-vacancy meta — marks the item as a job announcement. */
  jobMeta?: {
    department: LocalizedText;
    /** Employment type, e.g. "พนักงานจ้างตามภารกิจ". */
    type: LocalizedText;
    /** ISO date by which applications must be received, YYYY-MM-DD */
    deadline: string;
  };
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

/** A public procurement (e-GP) announcement — homepage Main Content + /e-gp hub. */
export interface ProcurementNotice {
  id: string;
  title: LocalizedText;
  /** Announcement reference number, e.g. "ฉ. 12/2569". */
  refNo: LocalizedText;
  /** Procurement method, e.g. "ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)". */
  method: LocalizedText;
  /** Owning division, e.g. "กองช่าง". */
  department: LocalizedText;
  /** Approved budget for the project. */
  budget: LocalizedText;
  /** Longer introduction shown on the notice detail page. */
  description: LocalizedText;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
  /** ISO date by which bids must be submitted, YYYY-MM-DD (optional). */
  deadline?: string;
  fileUrl: string;
  fileSize: string;
}

/** A public job vacancy — homepage Main Content. */
export interface JobOpening {
  id: string;
  title: LocalizedText;
  department: LocalizedText;
  /** Employment type, e.g. "พนักงานจ้างตามภารกิจ". */
  type: LocalizedText;
  /** ISO date, YYYY-MM-DD */
  publishDate: string;
  /** ISO date by which applications must be received, YYYY-MM-DD */
  deadline: string;
  fileUrl?: string;
  fileSize?: string;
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
