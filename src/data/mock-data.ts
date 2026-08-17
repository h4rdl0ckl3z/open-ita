/**
 * OpenITA — Centralized Mock Dataset.
 * ⚠️ Do NOT import this file directly into UI components or pages.
 * Always go through `src/lib/data-service.ts`.
 */

import type { ItaDocument, ItaIndicator } from "@/types/ita";
import type {
  ArchiveReport,
  CorporateContent,
  EService,
  NewsItem,
  OrgStats,
  ProcurementNotice,
  ThemeConfig,
  ThemePreset,
} from "@/types/open-ita";
import type { DynamicBlock } from "@/db/schema/navigation";
import { getItaComponentsTemplate } from "@/lib/ita-data-components";

export const mockDocuments: ItaDocument[] = [
  {
    id: 1,
    itaYearId: 1,
    itaCode: "O1",
    title: { th: "โครงสร้างองค์กร", en: "Organizational Structure" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o1-structure.pdf",
    fileKey: "/downloads/o1-structure.pdf",
    fileSize: 1258291,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "1.2 MB",
    publishDate: "2026-06-30",
    downloadCount: 184,
  },
  {
    id: 2,
    itaYearId: 2,
    itaCode: "O2",
    title: { th: "ข้อมูลผู้บริหาร", en: "Executive Information" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o2-executives.pdf",
    fileKey: "/downloads/o2-executives.pdf",
    fileSize: 880640,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "860 KB",
    publishDate: "2026-06-30",
    downloadCount: 157,
  },
  {
    id: 3,
    itaYearId: 3,
    itaCode: "O4",
    title: { th: "แผนพัฒนาท้องถิ่น (พ.ศ. 2566–2570)", en: "Local Development Plan (2023–2027)" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o4-dev-plan.pdf",
    fileKey: "/downloads/o4-dev-plan.pdf",
    fileSize: 5033165,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "4.8 MB",
    publishDate: "2026-07-02",
    downloadCount: 231,
  },
  {
    id: 4,
    itaYearId: 4,
    itaCode: "O8",
    title: { th: "รายงานการรับ–จ่ายเงินประจำปี", en: "Annual Receipts & Expenditure Report" },
    category: "budget",
    documentType: "upload",
    documentUrl: "/downloads/o8-finance-report.pdf",
    fileKey: "/downloads/o8-finance-report.pdf",
    fileSize: 2202010,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "2.1 MB",
    publishDate: "2026-07-10",
    downloadCount: 96,
  },
  {
    id: 5,
    itaYearId: 5,
    itaCode: "O9",
    title: { th: "แผนการใช้จ่ายเงินงบประมาณ", en: "Budget Expenditure Plan" },
    category: "budget",
    documentType: "upload",
    documentUrl: "/downloads/o9-expenditure-plan.pdf",
    fileKey: "/downloads/o9-expenditure-plan.pdf",
    fileSize: 1572864,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "1.5 MB",
    publishDate: "2026-07-10",
    downloadCount: 112,
  },
  {
    id: 6,
    itaYearId: 6,
    itaCode: "O12",
    title: { th: "แผนการจัดซื้อจัดจ้างประจำปีงบประมาณ", en: "Fiscal-Year Procurement Plan" },
    category: "procurement",
    documentType: "upload",
    documentUrl: "/downloads/o12-procurement-plan.pdf",
    fileKey: "/downloads/o12-procurement-plan.pdf",
    fileSize: 1003520,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "980 KB",
    publishDate: "2026-06-20",
    downloadCount: 342,
  },
  {
    id: 7,
    itaYearId: 7,
    itaCode: "O13",
    title: { th: "ประกาศราคากลางโครงการก่อสร้าง", en: "Estimated Price Announcement" },
    category: "procurement",
    documentType: "upload",
    documentUrl: "/downloads/o13-estimated-price.pdf",
    fileKey: "/downloads/o13-estimated-price.pdf",
    fileSize: 655360,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "640 KB",
    publishDate: "2026-07-15",
    downloadCount: 158,
  },
  {
    id: 8,
    itaYearId: 8,
    itaCode: "O16",
    title: { th: "รายงานผลการจัดซื้อจัดจ้าง", en: "Procurement Results Report" },
    category: "procurement",
    documentType: "upload",
    documentUrl: "/downloads/o16-procurement-results.pdf",
    fileKey: "/downloads/o16-procurement-results.pdf",
    fileSize: 1992294,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "1.9 MB",
    publishDate: "2026-07-18",
    downloadCount: 204,
  },
  {
    id: 9,
    itaYearId: 9,
    itaCode: "O20",
    title: { th: "ข้อมูลอัตรากำลังบุคลากร", en: "Personnel Data" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o20-staffing.pdf",
    fileKey: "/downloads/o20-staffing.pdf",
    fileSize: 1153434,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "1.1 MB",
    publishDate: "2026-06-25",
    downloadCount: 77,
  },
  {
    id: 10,
    itaYearId: 10,
    itaCode: "O24",
    title: { th: "คู่มือการปฏิบัติงานของหน่วยงาน", en: "Work Manual" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o24-work-manual.pdf",
    fileKey: "/downloads/o24-work-manual.pdf",
    fileSize: 2726298,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "2.6 MB",
    publishDate: "2026-06-28",
    downloadCount: 143,
  },
  {
    id: 11,
    itaYearId: 11,
    itaCode: "O27",
    title: { th: "แนวปฏิบัติการป้องกันการทุจริต", en: "Anti-Corruption Guidelines" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o27-anti-corruption.pdf",
    fileKey: "/downloads/o27-anti-corruption.pdf",
    fileSize: 737280,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "720 KB",
    publishDate: "2026-07-05",
    downloadCount: 268,
  },
  {
    id: 12,
    itaYearId: 12,
    itaCode: "O33",
    title: { th: "รายงานผลการประเมินคุณธรรมและความโปร่งใส", en: "ITA Assessment Report" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o33-ita-report.pdf",
    fileKey: "/downloads/o33-ita-report.pdf",
    fileSize: 3565158,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "3.4 MB",
    publishDate: "2026-07-22",
    downloadCount: 415,
  },
  {
    id: 13,
    itaYearId: 13,
    itaCode: "O39",
    title: { th: "ช่องทางการแจ้งเบาะแสการทุจริต", en: "Whistleblowing Channels" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o39-whistleblowing.pdf",
    fileKey: "/downloads/o39-whistleblowing.pdf",
    fileSize: 491520,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "480 KB",
    publishDate: "2026-07-08",
    downloadCount: 89,
  },
  {
    id: 14,
    itaYearId: 14,
    itaCode: "O41",
    title: { th: "การประเมินจริยธรรมของเจ้าหน้าที่รัฐ", en: "State Official Ethics Assessment" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o41-ethics-assessment.pdf",
    fileKey: "/downloads/o41-ethics-assessment.pdf",
    fileSize: 573440,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "560 KB",
    publishDate: "2026-07-20",
    downloadCount: 129,
  },
  {
    id: 15,
    itaYearId: 15,
    itaCode: "O3",
    title: { th: "อำนาจหน้าที่ขององค์กร", en: "Powers & Duties" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o3-powers-duties.pdf",
    fileKey: "/downloads/o3-powers-duties.pdf",
    fileSize: 430080,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "420 KB",
    publishDate: "2026-06-12",
    downloadCount: 143,
  },
  {
    id: 16,
    itaYearId: 16,
    itaCode: "O5",
    title: { th: "นโยบายการบริหารองค์กร", en: "Executive Policies" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o5-executive-policies.pdf",
    fileKey: "/downloads/o5-executive-policies.pdf",
    fileSize: 696320,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "680 KB",
    publishDate: "2026-06-14",
    downloadCount: 118,
  },
  {
    id: 17,
    itaYearId: 17,
    itaCode: "O6",
    title: { th: "กฎหมายที่เกี่ยวข้องกับการปฏิบัติงาน", en: "Applicable Laws" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o6-applicable-laws.pdf",
    fileKey: "/downloads/o6-applicable-laws.pdf",
    fileSize: 1887437,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "1.8 MB",
    publishDate: "2026-06-18",
    downloadCount: 74,
  },
  {
    id: 18,
    itaYearId: 18,
    itaCode: "O7",
    title: { th: "ข่าวประชาสัมพันธ์", en: "News & Announcements" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o7-announcements.pdf",
    fileKey: "/downloads/o7-announcements.pdf",
    fileSize: 399360,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "390 KB",
    publishDate: "2026-06-21",
    downloadCount: 203,
  },
  {
    id: 19,
    itaYearId: 19,
    itaCode: "O10",
    title: { th: "แผนการจัดซื้อจัดจ้างรายปี", en: "Annual Procurement Plan" },
    category: "procurement",
    documentType: "upload",
    documentUrl: "/downloads/o10-annual-procurement-plan.pdf",
    fileKey: "/downloads/o10-annual-procurement-plan.pdf",
    fileSize: 931840,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "910 KB",
    publishDate: "2026-06-05",
    downloadCount: 286,
  },
  {
    id: 20,
    itaYearId: 20,
    itaCode: "O11",
    title: { th: "ประกาศเผยแพร่แผนจัดซื้อจัดจ้าง", en: "Procurement Plan Publication" },
    category: "procurement",
    documentType: "upload",
    documentUrl: "/downloads/o11-procurement-plan-notice.pdf",
    fileKey: "/downloads/o11-procurement-plan-notice.pdf",
    fileSize: 552960,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "540 KB",
    publishDate: "2026-06-08",
    downloadCount: 167,
  },
  {
    id: 21,
    itaYearId: 21,
    itaCode: "O14",
    title: { th: "ราคากลางและการคำนวณราคากลาง", en: "Estimated Price Calculation" },
    category: "procurement",
    documentType: "upload",
    documentUrl: "/downloads/o14-price-calculation.pdf",
    fileKey: "/downloads/o14-price-calculation.pdf",
    fileSize: 1258291,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "1.2 MB",
    publishDate: "2026-06-26",
    downloadCount: 131,
  },
  {
    id: 22,
    itaYearId: 22,
    itaCode: "O15",
    title: { th: "บันทึกรายงานผลการพิจารณาจัดซื้อจัดจ้าง", en: "Bid Evaluation Record" },
    category: "procurement",
    documentType: "upload",
    documentUrl: "/downloads/o15-bid-evaluation.pdf",
    fileKey: "/downloads/o15-bid-evaluation.pdf",
    fileSize: 778240,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "760 KB",
    publishDate: "2026-07-01",
    downloadCount: 108,
  },
  {
    id: 23,
    itaYearId: 23,
    itaCode: "O17",
    title: { th: "การเปิดเผยข้อมูลจัดซื้อจัดจ้างรายไตรมาส", en: "Quarterly Procurement Disclosure" },
    category: "procurement",
    documentType: "upload",
    documentUrl: "/downloads/o17-quarterly-procurement.pdf",
    fileKey: "/downloads/o17-quarterly-procurement.pdf",
    fileSize: 645120,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "630 KB",
    publishDate: "2026-07-06",
    downloadCount: 95,
  },
  {
    id: 24,
    itaYearId: 24,
    itaCode: "O18",
    title: { th: "ข้อมูลอัตรากำลัง", en: "Staffing Information" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o18-staffing.pdf",
    fileKey: "/downloads/o18-staffing.pdf",
    fileSize: 491520,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "480 KB",
    publishDate: "2026-06-16",
    downloadCount: 88,
  },
  {
    id: 25,
    itaYearId: 25,
    itaCode: "O19",
    title: { th: "การบริหารทรัพยากรบุคคล", en: "HR Administration" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o19-hr-administration.pdf",
    fileKey: "/downloads/o19-hr-administration.pdf",
    fileSize: 737280,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "720 KB",
    publishDate: "2026-06-19",
    downloadCount: 66,
  },
  {
    id: 26,
    itaYearId: 26,
    itaCode: "O21",
    title: { th: "หลักเกณฑ์การบริหารและพัฒนาทรัพยากรบุคคล", en: "HR Development Criteria" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o21-hr-development.pdf",
    fileKey: "/downloads/o21-hr-development.pdf",
    fileSize: 860160,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "840 KB",
    publishDate: "2026-06-23",
    downloadCount: 71,
  },
  {
    id: 27,
    itaYearId: 27,
    itaCode: "O22",
    title: { th: "การประเมินผลการปฏิบัติงาน", en: "Performance Evaluation" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o22-performance-evaluation.pdf",
    fileKey: "/downloads/o22-performance-evaluation.pdf",
    fileSize: 522240,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "510 KB",
    publishDate: "2026-06-27",
    downloadCount: 59,
  },
  {
    id: 28,
    itaYearId: 28,
    itaCode: "O23",
    title: { th: "แผนอัตรากำลัง 3 ปี", en: "3-Year Staffing Plan" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o23-staffing-plan.pdf",
    fileKey: "/downloads/o23-staffing-plan.pdf",
    fileSize: 1153434,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "1.1 MB",
    publishDate: "2026-07-03",
    downloadCount: 102,
  },
  {
    id: 29,
    itaYearId: 29,
    itaCode: "O25",
    title: { th: "คู่มือการให้บริการประชาชน", en: "Public Service Handbook" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o25-service-handbook.pdf",
    fileKey: "/downloads/o25-service-handbook.pdf",
    fileSize: 2411725,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "2.3 MB",
    publishDate: "2026-07-09",
    downloadCount: 156,
  },
  {
    id: 30,
    itaYearId: 30,
    itaCode: "O26",
    title: { th: "รายงานการบริหารความเสี่ยง", en: "Risk Management Report" },
    category: "hr",
    documentType: "upload",
    documentUrl: "/downloads/o26-risk-management.pdf",
    fileKey: "/downloads/o26-risk-management.pdf",
    fileSize: 706560,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "690 KB",
    publishDate: "2026-07-12",
    downloadCount: 47,
  },
  {
    id: 31,
    itaYearId: 31,
    itaCode: "O28",
    title: { th: "นโยบายคุณธรรมและความโปร่งใส", en: "Integrity & Transparency Policy" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o28-integrity-policy.pdf",
    fileKey: "/downloads/o28-integrity-policy.pdf",
    fileSize: 604160,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "590 KB",
    publishDate: "2026-07-04",
    downloadCount: 178,
  },
  {
    id: 32,
    itaYearId: 32,
    itaCode: "O29",
    title: { th: "การเสริมสร้างวัฒนธรรมความโปร่งใส", en: "Transparency Culture Building" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o29-transparency-culture.pdf",
    fileKey: "/downloads/o29-transparency-culture.pdf",
    fileSize: 532480,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "520 KB",
    publishDate: "2026-07-07",
    downloadCount: 93,
  },
  {
    id: 33,
    itaYearId: 33,
    itaCode: "O30",
    title: { th: "แผนปฏิบัติการป้องกันการทุจริต", en: "Anti-Corruption Action Plan" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o30-anti-corruption-plan.pdf",
    fileKey: "/downloads/o30-anti-corruption-plan.pdf",
    fileSize: 829440,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "810 KB",
    publishDate: "2026-06-30",
    downloadCount: 214,
  },
  {
    id: 34,
    itaYearId: 34,
    itaCode: "O31",
    title: { th: "รายงานผลการดำเนินงานตามแผนป้องกันการทุจริต", en: "Anti-Corruption Plan Report" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o31-anti-corruption-report.pdf",
    fileKey: "/downloads/o31-anti-corruption-report.pdf",
    fileSize: 757760,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "740 KB",
    publishDate: "2026-07-13",
    downloadCount: 121,
  },
  {
    id: 35,
    itaYearId: 35,
    itaCode: "O32",
    title: { th: "การประเมินความเสี่ยงการทุจริต", en: "Corruption Risk Assessment" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o32-risk-assessment.pdf",
    fileKey: "/downloads/o32-risk-assessment.pdf",
    fileSize: 675840,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "660 KB",
    publishDate: "2026-07-11",
    downloadCount: 139,
  },
  {
    id: 36,
    itaYearId: 36,
    itaCode: "O34",
    title: { th: "ช่องทางการร้องเรียน", en: "Complaint Channels" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o34-complaint-channels.pdf",
    fileKey: "/downloads/o34-complaint-channels.pdf",
    fileSize: 358400,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "350 KB",
    publishDate: "2026-06-24",
    downloadCount: 187,
  },
  {
    id: 37,
    itaYearId: 37,
    itaCode: "O35",
    title: { th: "ข้อมูลสถิติการจัดการข้อร้องเรียน", en: "Complaint Statistics" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o35-complaint-statistics.pdf",
    fileKey: "/downloads/o35-complaint-statistics.pdf",
    fileSize: 460800,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "450 KB",
    publishDate: "2026-07-14",
    downloadCount: 63,
  },
  {
    id: 38,
    itaYearId: 38,
    itaCode: "O36",
    title: { th: "การจัดการข้อร้องเรียน", en: "Complaint Management" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o36-complaint-management.pdf",
    fileKey: "/downloads/o36-complaint-management.pdf",
    fileSize: 593920,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "580 KB",
    publishDate: "2026-07-16",
    downloadCount: 84,
  },
  {
    id: 39,
    itaYearId: 39,
    itaCode: "O37",
    title: { th: "ช่องทางการเข้าถึงข้อมูลข่าวสาร", en: "Information Access Channels" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o37-info-access.pdf",
    fileKey: "/downloads/o37-info-access.pdf",
    fileSize: 317440,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "310 KB",
    publishDate: "2026-06-29",
    downloadCount: 172,
  },
  {
    id: 40,
    itaYearId: 40,
    itaCode: "O38",
    title: { th: "การปรับปรุงระบบการทำงาน", en: "Work Improvement" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o38-work-improvement.pdf",
    fileKey: "/downloads/o38-work-improvement.pdf",
    fileSize: 450560,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "440 KB",
    publishDate: "2026-07-17",
    downloadCount: 52,
  },
  {
    id: 41,
    itaYearId: 41,
    itaCode: "O40",
    title: { th: "มาตรการคุ้มครองผู้แจ้งเบาะแส", en: "Whistleblower Protection" },
    category: "policy",
    documentType: "upload",
    documentUrl: "/downloads/o40-whistleblower-protection.pdf",
    fileKey: "/downloads/o40-whistleblower-protection.pdf",
    fileSize: 501760,
    fileType: "application/pdf",
    sortOrder: 0,
    year: 2569,
    fileSizeLabel: "490 KB",
    publishDate: "2026-07-19",
    downloadCount: 116,
  },
];

const baseMockNews: NewsItem[] = [
  {
    id: "news-01",
    itaId: "O33",
    title: {
      th: "ผลการประเมิน ITA ประจำปี 2569 : อบต. ทุ่งสุข ผ่านเกณฑ์ระดับ AA",
      en: "ITA 2026 Assessment: Thung Suk TSAO achieves an AA rating",
    },
    excerpt: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข ได้รับผลการประเมินคุณธรรมและความโปร่งใสของหน่วยงานภาครัฐ ประจำปีงบประมาณ พ.ศ. 2569 อยู่ในระดับ AA คะแนน 86.40 จาก 100 คะแนน",
      en: "Thung Suk Subdistrict Administrative Organization received an AA rating (86.40 out of 100) in the 2026 fiscal-year Integrity and Transparency Assessment.",
    },
    body: {
      th: "สำนักงานคณะกรรมการป้องกันและปราบปรามการทุจริตแห่งชาติ (ป.ป.ช.) ได้ประกาศผลการประเมินคุณธรรมและความโปร่งใสของหน่วยงานภาครัฐ (ITA) ประจำปีงบประมาณ พ.ศ. 2569 โดยองค์การบริหารส่วนตำบลทุ่งสุข ได้รับผลการประเมินอยู่ในระดับ AA ด้วยคะแนนรวม 86.40 จาก 100 คะแนน\n\nนายกองค์การบริหารส่วนตำบลทุ่งสุข กล่าวว่า ผลการประเมินครั้งนี้สะท้อนความมุ่งมั่นของบุคลากรทุกคนในการเปิดเผยข้อมูลข่าวสารอย่างโปร่งใส และยืนยันว่าจะยังคงพัฒนาการให้บริการและความโปร่งใสขององค์กรอย่างต่อเนื่องต่อไป",
      en: "The Office of the NACC has announced the results of the Integrity and Transparency Assessment (ITA) for fiscal year 2026. Thung Suk Subdistrict Administrative Organization achieved an AA rating with a total score of 86.40 out of 100.\n\nThe Mayor of Thung Suk TSAO said the result reflects the dedication of all staff to transparent disclosure of public information, and confirmed the organization will continue to develop its services and transparency.",
    },
    category: { th: "ประกาศ", en: "Announcement" },
    publishDate: "2026-07-28",
    content: {
      th: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "อบต. ทุ่งสุข เผยแพร่ผลการประเมิน ITA 2569 และเอกสารประกอบตามองค์ประกอบด้านข้อมูลของตัวชี้วัด O33 ตามคู่มือการประเมิน",
              },
            ],
          },
        ],
      },
      en: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Thung Suk TSAO publishes its FY 2026 ITA results and the supporting documents for indicator O33's data components, per the assessment manual.",
              },
            ],
          },
        ],
      },
      components: [
        {
          code: "o33-topic",
          title: {
            th: "ผลการประเมิน ITA ปี 2569",
            en: "ITA 2026 assessment results",
          },
          status: "published",
          fileUrls: [
            "https://example.com/ita/2026/o33-results.pdf",
            "https://example.com/ita/2026/scorecard.csv",
          ],
          notes: {
            th: "ประกาศผลการประเมินระดับ AA คะแนน 86.40 จาก 100",
            en: "AA rating, 86.40 out of 100",
          },
        },
        {
          code: "o25",
          title: {
            th: "การนำผลการประเมิน ITA ไปสู่การพัฒนาองค์กร",
            en: "Using ITA results for development",
          },
          status: "published",
          fileUrls: ["https://example.com/ita/2026/o33-improvement-plan.pdf"],
        },
        {
          code: "o26",
          title: {
            th: "รายงานผลการส่งเสริมคุณธรรมและความโปร่งใสภายในหน่วยงาน",
            en: "Integrity & transparency promotion report",
          },
          status: "in_progress",
          fileUrls: [],
        },
      ],
    },
  },
  {
    id: "news-02",
    title: {
      th: "เปิดรับฟังความคิดเห็นแผนพัฒนาท้องถิ่น 5 ปี (พ.ศ. 2570–2574)",
      en: "Public hearing: 5-year Local Development Plan (2027–2031)",
    },
    excerpt: {
      th: "ขอเชิญประชาชนร่วมแสดงความคิดเห็นต่อร่างแผนพัฒนาท้องถิ่นฉบับใหม่ ผ่านช่องทางออนไลน์หรือ ณ สำนักงาน อบต. ทุ่งสุข ภายในวันที่ 30 สิงหาคม 2569",
      en: "Residents are invited to share feedback on the draft Local Development Plan online or at the TSAO office until 30 August 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข ขอเชิญชวนประชาชนและผู้มีส่วนได้ส่วนเสียร่วมแสดงความคิดเห็นต่อร่างแผนพัฒนาท้องถิ่น 5 ปี (พ.ศ. 2570–2574) เพื่อให้แผนพัฒนาท้องถิ่นตอบสนองความต้องการของประชาชนอย่างแท้จริง\n\nประชาชนสามารถแสดงความคิดเห็นได้ทางเว็บไซต์องค์กร ช่องทางออนไลน์ หรือยื่นด้วยตนเอง ณ สำนักงาน อบต. ทุ่งสุข ได้จนถึงวันที่ 30 สิงหาคม 2569 ภายในเวลาราชการ",
      en: "Thung Suk TSAO invites residents and stakeholders to share their views on the draft 5-year Local Development Plan (2027–2031), so the plan genuinely responds to the needs of the people.\n\nFeedback can be submitted via the organization website, online channels, or in person at the TSAO office until 30 August 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-07-15",
  },
  {
    id: "news-03",
    itaId: "O16",
    title: {
      th: "ประกาศผลผู้ชนะการเสนอราคาโครงการปรับปรุงถนนสายทุ่งสุข 3",
      en: "Contract award announced: Thung Suk Road 3 improvement project",
    },
    excerpt: {
      th: "คณะกรรมการพิจารณาผลการประกวดราคาโครงการปรับปรุงถนนสายทุ่งสุข 3 ประกาศผู้ชนะการเสนอราคาเรียบร้อยแล้ว ตามประกาศเลขที่ 12/2569",
      en: "The bid evaluation committee has announced the winning bidder for the Thung Suk Road 3 improvement project, per notice No. 12/2026.",
    },
    body: {
      th: "คณะกรรมการพิจารณาผลการประกวดราคาโครงการปรับปรุงถนนสายทุ่งสุข 3 ได้พิจารณาเอกสารข้อเสนอของผู้ยื่นเสนอราคาทั้งหมดอย่างละเอียดและโปร่งใสแล้ว จึงประกาศผู้ชนะการเสนอราคาตามประกาศเลขที่ 12/2569\n\nรายละเอียดของผู้ชนะการเสนอราคาและราคาที่ชนะการประมูล เปิดเผยไว้ในหน้าข้อมูลการจัดซื้อจัดจ้างของเว็บไซต์ เพื่อให้ประชาชนสามารถตรวจสอบได้ตามหลักธรรมาภิบาล",
      en: "The bid evaluation committee has thoroughly and transparently reviewed all proposals for the Thung Suk Road 3 improvement project, and has announced the winning bidder per notice No. 12/2026.\n\nDetails of the winning bidder and the awarded price are published on the procurement documents page of this website, in line with good governance principles.",
    },
    category: { th: "จัดซื้อจัดจ้าง", en: "Procurement" },
    publishDate: "2026-07-08",
    content: {
      th: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "ประกาศผลผู้ชนะการเสนอราคาโครงการปรับปรุงถนนสายทุ่งสุข 3 พร้อมสรุปผลการจัดซื้อจัดจ้างตามองค์ประกอบด้านข้อมูลของตัวชี้วัด O16",
              },
            ],
          },
        ],
      },
      en: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Contract award for the Thung Suk Road 3 improvement project, with procurement results per indicator O16's data components.",
              },
            ],
          },
        ],
      },
      components: [
        {
          code: "o16-topic",
          title: {
            th: "รายงานสรุปผลการจัดซื้อจัดจ้างหรือการจัดหาพัสดุประจำปี",
            en: "Annual procurement results report",
          },
          status: "published",
          fileUrls: ["https://example.com/egp/2026/o16-annual-report.pdf"],
        },
        {
          code: "o12",
          title: {
            th: "สรุปผลการจัดซื้อจัดจ้างรายเดือน (สขร.1)",
            en: "Monthly procurement summary (สขร.1)",
          },
          status: "ready",
          fileUrls: [],
        },
      ],
    },
  },
  {
    id: "news-04",
    title: {
      th: "อบรมคุณธรรมและความโปร่งใสสำหรับบุคลากร ประจำปี 2569",
      en: "Ethics & transparency training for personnel, FY 2026",
    },
    excerpt: {
      th: "อบต. ทุ่งสุข จัดอบรมเสริมสร้างคุณธรรม จริยธรรม และความโปร่งใสให้แก่บุคลากรทุกส่วนราชการ เพื่อยกระดับการให้บริการประชาชน",
      en: "The TSAO hosted ethics, integrity and transparency training for all departments to raise the quality of public services.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดโครงการอบรมเสริมสร้างคุณธรรม จริยธรรม และความโปร่งใสให้แก่บุคลากรทุกส่วนราชการ เพื่อยกระดับมาตรฐานการปฏิบัติงานและสร้างวัฒนธรรมองค์กรที่ยึดมั่นในความซื่อสัตย์\n\nการอบรมครั้งนี้ครอบคลุมแนวปฏิบัติการป้องกันผลประโยชน์ทับซ้อน การให้บริการประชาชนตามหลักธรรมาภิบาล และการรายงานการทุจริตภายในองค์กร",
      en: "Thung Suk TSAO organized an ethics, integrity and transparency training program for staff across all departments, to raise work standards and build an organizational culture rooted in honesty.\n\nThe training covered conflict-of-interest prevention practices, good-governance public services, and internal corruption reporting procedures.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-06-22",
    media: {
      coverImage: "/images/event-training-1.svg",
      images: [
        "/images/event-training-1.svg",
        "/images/event-training-2.svg",
        "/images/event-training-3.svg",
      ],
    },
  },
  {
    id: "news-05",
    title: {
      th: "งานวันเด็กแห่งชาติ ประจำปี 2569",
      en: "National Children's Day 2026",
    },
    excerpt: {
      th: "ขอเชิญชวนผู้ปกครองและเด็ก ๆ ร่วมงานวันเด็กแห่งชาติ ณ ลานวัฒนธรรมกลางหมู่บ้าน พร้อมกิจกรรมและของขวัญมากมาย",
      en: "Families are invited to National Children's Day festivities at the central culture square, with activities and gifts for all.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข ได้จัดงานวันเด็กแห่งชาติ ประจำปี 2569 ณ ลานวัฒนธรรมกลางหมู่บ้าน เมื่อวันที่ 10 มกราคม 2569 โดยมีเด็ก เยาวชน และผู้ปกครองเข้าร่วมงานอย่างคับคั่ง\n\nภายในงานมีกิจกรรมส่งเสริมการเรียนรู้ การแสดงของเด็กและเยาวชน ของขวัญของรางวัล และอาหารเครื่องดื่มสำหรับผู้มาร่วมงานทุกคน ท่ามกลางบรรยากาศที่อบอุ่นและสนุกสนาน",
      en: "Thung Suk TSAO held National Children's Day 2026 at the central culture square on 10 January 2026, drawing a large turnout of children, youth and parents.\n\nThe event featured learning activities, performances by children and youth, gifts and prizes, and food and drinks for all attendees in a warm and joyful atmosphere.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-06-05",
    media: {
      coverImage: "/images/event-kids-1.svg",
      images: [
        "/images/event-kids-1.svg",
        "/images/event-kids-2.svg",
        "/images/event-kids-3.svg",
        "/images/event-kids-4.svg",
      ],
    },
  },
  // Job announcements (ประกาศรับสมัครงาน) — NewsItems under the
  // ประชาสัมพันธ์ category so they appear at /news?category=ประชาสัมพันธ์.
  // The homepage jobs panel derives from these via getJobOpenings(); keep
  // their job-*.pdf placeholders in public/downloads/ in sync.
  {
    id: "news-06",
    title: {
      th: "ประกาศรับสมัครงาน นักวิชาการเงินและบัญชีปฏิบัติการ",
      en: "Job announcement: Accountant (professional level)",
    },
    excerpt: {
      th: "กองคลัง ประกาศรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่งนักวิชาการเงินและบัญชีปฏิบัติการ ยื่นใบสมัครได้ถึงวันที่ 28 สิงหาคม 2569",
      en: "The Finance Division invites applications for a mission-based contract Accountant (professional level). Applications close 28 August 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่ง นักวิชาการเงินและบัญชีปฏิบัติการ สังกัดกองคลัง จำนวน 1 อัตรา\n\nผู้สมัครต้องสำเร็จการศึกษาระดับปริญญาตรี สาขาบัญชี การเงิน หรือสาขาที่เกี่ยวข้อง และมีคุณสมบัติทั่วไปตามมาตรา 51 แห่งพระราชบัญญัติระเบียบบริหารงานบุคคลส่วนท้องถิ่น พ.ศ. 2542\n\nผู้สนใจสามารถยื่นใบสมัครพร้อมเอกสารหลักฐานได้ที่สำนักงาน อบต. ทุ่งสุข หรือดาวน์โหลดใบสมัครและรายละเอียดเพิ่มเติมได้จากประกาศแนบท้ายข่าวนี้ ตั้งแต่บัดนี้จนถึงวันที่ 28 สิงหาคม 2569 ภายในเวลาราชการ",
      en: "Thung Suk Subdistrict Administrative Organization invites applications for one (1) mission-based contract position of Accountant (professional level), attached to the Finance Division.\n\nApplicants must hold a bachelor's degree in accounting, finance or a related field, and meet the general qualifications under Section 51 of the Local Personnel Administration Act B.E. 2542.\n\nInterested candidates may submit applications with supporting documents at the TSAO office, or download the application form and full details from the attached announcement, from now until 28 August 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-08-05",
    fileUrl: "/downloads/job-accountant.pdf",
    fileSize: "480 KB",
    jobMeta: {
      department: { th: "กองคลัง", en: "Finance Division" },
      type: { th: "พนักงานจ้างตามภารกิจ", en: "Mission-based contract employee" },
      deadline: "2026-08-28",
    },
  },
  {
    id: "news-07",
    title: {
      th: "ประกาศรับสมัครงาน นักจัดการงานทั่วไปปฏิบัติการ",
      en: "Job announcement: General administration officer",
    },
    excerpt: {
      th: "สำนักงานปลัด ประกาศรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่งนักจัดการงานทั่วไปปฏิบัติการ ยื่นใบสมัครได้ถึงวันที่ 28 สิงหาคม 2569",
      en: "The Office of the Permanent Secretary invites applications for a mission-based contract General Administration Officer. Applications close 28 August 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่ง นักจัดการงานทั่วไปปฏิบัติการ สังกัดสำนักงานปลัด จำนวน 1 อัตรา\n\nผู้สมัครต้องสำเร็จการศึกษาระดับปริญญาตรี สาขารัฐประศาสนศาสตร์ บริหารธุรกิจ หรือสาขาที่เกี่ยวข้อง และมีความรู้ความสามารถเหมาะสมกับตำแหน่ง\n\nผู้สนใจสามารถยื่นใบสมัครพร้อมเอกสารหลักฐานได้ที่สำนักงาน อบต. ทุ่งสุข หรือดาวน์โหลดใบสมัครและรายละเอียดเพิ่มเติมได้จากประกาศแนบท้ายข่าวนี้ ตั้งแต่บัดนี้จนถึงวันที่ 28 สิงหาคม 2569 ภายในเวลาราชการ",
      en: "Thung Suk Subdistrict Administrative Organization invites applications for one (1) mission-based contract position of General Administration Officer, attached to the Office of the Permanent Secretary.\n\nApplicants must hold a bachelor's degree in public administration, business administration or a related field, and be suitably qualified for the position.\n\nInterested candidates may submit applications with supporting documents at the TSAO office, or download the application form and full details from the attached announcement, from now until 28 August 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-08-06",
    fileUrl: "/downloads/job-general-affairs.pdf",
    fileSize: "510 KB",
    jobMeta: {
      department: { th: "สำนักงานปลัด", en: "Office of the Permanent Secretary" },
      type: { th: "พนักงานจ้างตามภารกิจ", en: "Mission-based contract employee" },
      deadline: "2026-08-28",
    },
  },
  {
    id: "news-08",
    title: {
      th: "ประกาศรับสมัครงาน พนักงานขับรถยนต์ (รถบรรทุกน้ำเอนกประสงค์)",
      en: "Job announcement: Vehicle driver (multipurpose water truck)",
    },
    excerpt: {
      th: "กองช่าง ประกาศรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างทั่วไป ตำแหน่งพนักงานขับรถยนต์ (รถบรรทุกน้ำเอนกประสงค์) ยื่นใบสมัครได้ถึงวันที่ 2 กันยายน 2569",
      en: "The Public Works Division invites applications for a general contract Vehicle Driver (multipurpose water truck). Applications close 2 September 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างทั่วไป ตำแหน่ง พนักงานขับรถยนต์ (รถบรรทุกน้ำเอนกประสงค์) สังกัดกองช่าง จำนวน 1 อัตรา\n\nผู้สมัครต้องมีอายุไม่ต่ำกว่า 18 ปีบริบูรณ์ มีใบอนุญาตขับขี่รถยนต์ประเภทที่ 2 ขึ้นไป และสามารถปฏิบัติงานนอกเวลาราชการได้ตามความจำเป็น\n\nผู้สนใจสามารถยื่นใบสมัครพร้อมเอกสารหลักฐานได้ที่สำนักงาน อบต. ทุ่งสุข หรือดาวน์โหลดใบสมัครและรายละเอียดเพิ่มเติมได้จากประกาศแนบท้ายข่าวนี้ ตั้งแต่บัดนี้จนถึงวันที่ 2 กันยายน 2569 ภายในเวลาราชการ",
      en: "Thung Suk Subdistrict Administrative Organization invites applications for one (1) general contract position of Vehicle Driver (multipurpose water truck), attached to the Public Works Division.\n\nApplicants must be at least 18 years of age, hold a driver's licence (type 2 or above), and be able to work outside office hours when required.\n\nInterested candidates may submit applications with supporting documents at the TSAO office, or download the application form and full details from the attached announcement, from now until 2 September 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-08-10",
    fileUrl: "/downloads/job-driver.pdf",
    fileSize: "390 KB",
    jobMeta: {
      department: { th: "กองช่าง", en: "Public Works Division" },
      type: { th: "พนักงานจ้างทั่วไป", en: "General contract employee" },
      deadline: "2026-09-02",
    },
  },
  {
    id: "news-09",
    title: {
      th: "ประกาศรับสมัครงาน นักวิชาการสาธารณสุขปฏิบัติการ",
      en: "Job announcement: Public health technical officer",
    },
    excerpt: {
      th: "กองสาธารณสุขและสิ่งแวดล้อม ประกาศรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่งนักวิชาการสาธารณสุขปฏิบัติการ ยื่นใบสมัครได้ถึงวันที่ 4 กันยายน 2569",
      en: "The Public Health & Environment Division invites applications for a mission-based contract Public Health Technical Officer. Applications close 4 September 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่ง นักวิชาการสาธารณสุขปฏิบัติการ สังกัดกองสาธารณสุขและสิ่งแวดล้อม จำนวน 1 อัตรา\n\nผู้สมัครต้องสำเร็จการศึกษาระดับปริญญาตรี สาขาสาธารณสุขศาสตร์ หรือสาขาที่เกี่ยวข้อง และมีคุณสมบัติเหมาะสมกับตำแหน่ง\n\nผู้สนใจสามารถยื่นใบสมัครพร้อมเอกสารหลักฐานได้ที่สำนักงาน อบต. ทุ่งสุข หรือดาวน์โหลดใบสมัครและรายละเอียดเพิ่มเติมได้จากประกาศแนบท้ายข่าวนี้ ตั้งแต่บัดนี้จนถึงวันที่ 4 กันยายน 2569 ภายในเวลาราชการ",
      en: "Thung Suk Subdistrict Administrative Organization invites applications for one (1) mission-based contract position of Public Health Technical Officer, attached to the Public Health & Environment Division.\n\nApplicants must hold a bachelor's degree in public health or a related field, and be suitably qualified for the position.\n\nInterested candidates may submit applications with supporting documents at the TSAO office, or download the application form and full details from the attached announcement, from now until 4 September 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-08-11",
    fileUrl: "/downloads/job-public-health.pdf",
    fileSize: "560 KB",
    jobMeta: {
      department: { th: "กองสาธารณสุขและสิ่งแวดล้อม", en: "Public Health & Environment Division" },
      type: { th: "พนักงานจ้างตามภารกิจ", en: "Mission-based contract employee" },
      deadline: "2026-09-04",
    },
  },
  // Event posts (หมวดกิจกรรม) with rich media — cover image, photo gallery,
  // embedded YouTube video and a self-hosted video. The images are the
  // generated placeholders in public/images/ (see
  // scripts/generate-event-placeholders.mjs).
  {
    id: "news-10",
    title: {
      th: "กีฬาสีสัมพันธ์ตำบลทุ่งสุข ประจำปี 2569 สร้างความสามัคคีในชุมชน",
      en: "Thung Suk inter-zone sports day 2026 brings the community together",
    },
    excerpt: {
      th: "อบต. ทุ่งสุข จัดการแข่งขันกีฬาสีสัมพันธ์ประจำปี 2569 โดยมีทีมจาก 4 โซนของตำบลเข้าร่วมชิงชัย พร้อมขบวนพาเหรดและกิจกรรมสันทนาการ",
      en: "The TSAO hosted the 2026 inter-zone sports day, with teams from all four zones competing, plus a parade and recreational activities.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดการแข่งขันกีฬาสีสัมพันธ์ประจำปี 2569 ณ สนามกีฬากลางตำบล โดยมีทีมนักกีฬาจาก 4 โซนของตำบลเข้าร่วมการแข่งขัน ประกอบด้วยกีฬาฟุตบอล วอลเลย์บอล ตะกร้อ และกีฬาพื้นบ้าน\n\nภายในงานมีการเดินขบวนพาเหรดของแต่ละสี การแสดงของเยาวชน และกิจกรรมสันทนาการ สร้างความสนุกสนานและความสามัคคีในหมู่ประชาชนชาวตำบลทุ่งสุข โดยทีมชนะเลิศได้รับถ้วยรางวัลจากนายก อบต. ทุ่งสุข",
      en: "Thung Suk TSAO hosted the 2026 inter-zone sports day at the central sports ground, with athlete teams from all four zones competing in football, volleyball, sepak takraw and traditional games.\n\nThe event featured colour parades, youth performances and recreational activities, bringing fun and unity to the residents of Thung Suk. The winning team received the trophy from the Mayor of Thung Suk TSAO.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-08-08",
    media: {
      coverImage: "/images/event-sports-1.svg",
      images: [
        "/images/event-sports-1.svg",
        "/images/event-sports-2.svg",
        "/images/event-sports-3.svg",
      ],
      youtubeId: "aqz-KE-bpKQ",
    },
  },
  {
    id: "news-11",
    title: {
      th: "อบต. ทุ่งสุข ร่วมใจปลูกป่าเฉลิมพระเกียรติและเก็บขยะริมคลอง",
      en: "Thung Suk TSAO volunteers plant trees and clean the canal banks",
    },
    excerpt: {
      th: "บุคลากร อบต. ทุ่งสุข พร้อมด้วยอาสาสมัครท้องถิ่น ร่วมกิจกรรมปลูกป่าเฉลิมพระเกียรติและเก็บขยะริมคลองสายทุ่งสุข เพื่อฟื้นฟูสิ่งแวดล้อม",
      en: "TSAO staff joined local volunteers to plant trees and collect waste along the Thung Suk canal as part of an environmental restoration drive.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดกิจกรรมโครงการอนุรักษ์ทรัพยากรธรรมชาติและสิ่งแวดล้อม ประจำปี 2569 โดยบุคลากรขององค์กรร่วมกับอาสาสมัครท้องถิ่น ปลูกต้นไม้กว่า 500 ต้น ตามแนวคลองสายทุ่งสุข\n\nพร้อมกันนี้ยังได้ร่วมกันเก็บขยะและวัชพืชบริเวณริมคลอง เพื่อฟื้นฟูสภาพแวดล้อมและแหล่งน้ำของชุมชนให้กลับมาสะอาดและอุดมสมบูรณ์อีกครั้ง",
      en: "Thung Suk TSAO organized the 2026 natural resources and environment conservation project. Staff and local volunteers planted more than 500 trees along the Thung Suk canal.\n\nThey also collected waste and weeds from the canal banks, restoring the community's waterways and environment to be clean and healthy again.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-08-12",
    media: {
      coverImage: "/images/event-env-1.svg",
      images: [
        "/images/event-env-1.svg",
        "/images/event-env-2.svg",
      ],
      // Demo placeholder — swap for a real self-hosted video file in
      // production (public/videos/…).
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    },
  },
  {
    id: "news-12",
    title: {
      th: "อบต. ทุ่งสุข จัดงานสืบสานประเพณีสงกรานต์ ประจำปี 2569",
      en: "Thung Suk TSAO hosts the 2026 Songkran tradition festival",
    },
    excerpt: {
      th: "สรงน้ำพระ รดน้ำดำหัวผู้สูงอายุ ขบวนแห่นางสงกรานต์ และกิจกรรมสาดน้ำอย่างสนุกสนาน ณ ลานวัฒนธรรมกลางหมู่บ้าน",
      en: "Bathing the Buddha, paying respects to elders, a Nang Songkran procession and lively water-splashing at the central culture square.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดงานสืบสานประเพณีสงกรานต์ ประจำปี 2569 ณ ลานวัฒนธรรมกลางหมู่บ้าน โดยเริ่มด้วยพิธีสรงน้ำพระและรดน้ำดำหัวผู้สูงอายุ เพื่อความเป็นสิริมงคลและสืบสานวัฒนธรรมอันดีงามของท้องถิ่น\n\nภายในงานมีขบวนแห่นางสงกรานต์ การแสดงของชุมชน และกิจกรรมสาดน้ำอย่างสนุกสนานสำหรับทุกเพศทุกวัย โดยได้อำนวยความสะดวกด้านรถบริการน้ำและมาตรการรักษาความปลอดภัยตลอดงาน",
      en: "Thung Suk TSAO organized the 2026 Songkran tradition festival at the central culture square, beginning with a Buddha-bathing ceremony and paying respects to elders, preserving the community's cultural heritage.\n\nThe event featured a Nang Songkran procession, community performances and joyful water-splashing for all ages, with water trucks and safety measures in place throughout.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-04-15",
    media: {
      coverImage: "/images/event-festival-1.svg",
      images: [
        "/images/event-festival-1.svg",
        "/images/event-festival-2.svg",
        "/images/event-festival-3.svg",
      ],
    },
  },
  {
    id: "news-13",
    title: {
      th: "โครงการฝึกอาชีพเสริมรายได้ชุมชน อบรมงานฝีมือจากผ้าทอ",
      en: "Community income training: handwoven textile craft workshop",
    },
    excerpt: {
      th: "กลุ่มสตรีและผู้สนใจในพื้นที่ร่วมอบรมการทอผ้าและแปรรูปผลิตภัณฑ์จากผ้า เพื่อเสริมรายได้ครัวเรือนและสร้างอาชีพที่ยั่งยืน",
      en: "Local women's groups and residents joined a weaving and textile-product workshop to boost household income and build sustainable livelihoods.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข ร่วมกับศูนย์การเรียนรู้ชุมชน จัดโครงการฝึกอาชีพเสริมรายได้ โดยอบรมการทอผ้าพื้นเมืองและการแปรรูปผลิตภัณฑ์จากผ้า อาทิ กระเป๋า ผ้าคลุมไหล่ และของใช้ในครัวเรือน\n\nผู้เข้าร่วมอบรมจำนวน 40 คน ได้ฝึกปฏิบัติจริงกับวิทยากรผู้ชำนาญ พร้อมรับความรู้ด้านการตลาดและการจำหน่ายออนไลน์ เพื่อต่อยอดเป็นอาชีพเสริมที่สร้างรายได้อย่างยั่งยืน",
      en: "Thung Suk TSAO, together with the community learning centre, organized an income-training project teaching traditional weaving and textile products such as bags, shawls and household items.\n\nForty participants practised hands-on with expert trainers and learned marketing and online-selling skills to grow the craft into a sustainable side income.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-05-20",
    media: {
      coverImage: "/images/event-craft-1.svg",
      images: [
        "/images/event-craft-1.svg",
        "/images/event-craft-2.svg",
        "/images/event-craft-3.svg",
      ],
      // Demo placeholder — swap for the actual training video in production.
      youtubeId: "M7lc1UVf-VE",
    },
  },
  {
    id: "news-14",
    title: {
      th: "ประชุมประชาคมหมู่บ้าน รับฟังข้อเสนอโครงการพัฒนาประจำปี",
      en: "Village community meeting: public hearing on annual development projects",
    },
    excerpt: {
      th: "ชาวบ้านร่วมประชุมประชาคมเพื่อเสนอและคัดเลือกลำดับความสำคัญของโครงการพัฒนาหมู่บ้าน สำหรับปีงบประมาณถัดไป",
      en: "Residents gathered to propose and prioritize village development projects for the coming fiscal year.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดประชุมประชาคมหมู่บ้าน ประจำเดือนกรกฎาคม ณ ศาลาประชาคม เพื่อรับฟังความคิดเห็นและข้อเสนอโครงการพัฒนาจากประชาชนทุกหมู่บ้าน\n\nที่ประชุมร่วมกันพิจารณาและจัดลำดับความสำคัญของโครงการ อาทิ การปรับปรุงถนน ระบบประปาหมู่บ้าน และไฟฟ้าส่องสว่าง ก่อนนำเข้าสู่แผนพัฒนาท้องถิ่นอย่างโปร่งใสและมีส่วนร่วม",
      en: "Thung Suk TSAO held the July village community meeting at the pavilion to hear opinions and project proposals from residents of every village.\n\nThe meeting reviewed and prioritized projects such as road improvements, village water supply and street lighting, before transparently incorporating them into the local development plan with public participation.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-07-30",
    media: {
      coverImage: "/images/event-meeting-1.svg",
      images: [
        "/images/event-meeting-1.svg",
        "/images/event-meeting-2.svg",
        "/images/event-meeting-3.svg",
      ],
    },
  },
];

/**
 * ITA disclosure posts (docs/update/3.md — องค์ประกอบด้านข้อมูล) — one news
 * post per indicator O1–O41 carrying the manual's data-component checklist
 * (src/lib/ita-data-components.ts, from the ITA 2569 manual §6.5), every
 * component `published` and pointed at the indicator's evidence URL. This
 * models the minimum-components + matching-URL disclosure the OIT rules
 * require, so demo mode shows a fully-compliant set. O16/O33 keep their
 * hand-authored richer posts above (they already carry checklists); the
 * remaining codes are generated from the canonical templates so demo mode
 * and a seeded database render identically (seed/ita.ts inserts the same
 * `itaId` posts).
 */
function buildItaDisclosurePosts(): NewsItem[] {
  const handAuthored = new Set(["O16", "O33"]);
  return mockIndicators
    .filter((indicator) => !handAuthored.has(indicator.itaCode))
    .map((indicator) => {
      const code = indicator.itaCode;
      const doc = mockDocuments.find((item) => item.itaCode === code);
      const url = doc?.documentUrl ?? "";
      const components = getItaComponentsTemplate(code, indicator.title).map(
        (component) => ({
          ...component,
          status: "published" as const,
          // Evidence URL — the indicator's disclosure PDF (matches the
          // component the manual assigns to this code, per 3.md).
          fileUrls: url ? [url] : [],
        }),
      );
      const th =
        `อบต. ทุ่งสุข เผยแพร่เอกสารหลักฐานตามองค์ประกอบด้านข้อมูลของตัวชี้วัด ${code} ` +
        "ตามคู่มือการประเมิน ITA ประจำปีงบประมาณ พ.ศ. 2569";
      const en =
        `Thung Suk TSAO publishes the evidence for indicator ${code}'s data ` +
        "components, per the ITA FY 2026 assessment manual.";
      return {
        id: `post-${code.toLowerCase()}`,
        itaId: code,
        title: indicator.title,
        excerpt: { th, en },
        body: { th, en },
        category: { th: "ประกาศ", en: "Announcement" },
        publishDate: doc?.publishDate ?? "2026-06-30",
        content: {
          th: {
            type: "doc",
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: th }],
              },
            ],
          },
          en: {
            type: "doc",
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: en }],
              },
            ],
          },
          components,
        },
      };
    });
}

/**
 * Public procurement (e-GP) announcements — shown in the homepage Main
 * Content band alongside job openings (Gov Web 3.0 homepage architecture).
 */
export const mockProcurementNotices: ProcurementNotice[] = [
  {
    id: "egp-01",
    title: {
      th: "ประกวดราคาโครงการปรับปรุงถนนสายทุ่งสุข 3",
      en: "E-bidding: Thung Suk Road 3 improvement project",
    },
    refNo: { th: "ประกาศเลขที่ ฉ. 12/2569", en: "Notice No. 12/2026" },
    method: {
      th: "ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
      en: "Electronic bidding (e-bidding)",
    },
    department: { th: "กองช่าง", en: "Public Works Division" },
    budget: { th: "5,800,000 บาท", en: "THB 5,800,000" },
    description: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะประกวดราคาจ้างเหมาก่อสร้างโครงการปรับปรุงถนนสายทุ่งสุข 3 ด้วยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding) ตามพระราชบัญญัติการจัดซื้อจัดจ้างและการบริหารพัสดุภาครัฐ พ.ศ. 2560\n\nผู้ยื่นข้อเสนอต้องมีคุณสมบัติตรงตามเงื่อนไขที่กำหนดในเอกสารประกวดราคา โดยยื่นข้อเสนอทางระบบจัดซื้อจัดจ้างภาครัฐด้วยอิเล็กทรอนิกส์ (e-GP) ภายในกำหนดเวลาที่ประกาศ",
      en: "Thung Suk Subdistrict Administrative Organization intends to procure road improvement works for Thung Suk Road 3 through electronic bidding (e-bidding), in accordance with the Public Procurement and Supplies Administration Act B.E. 2560 (2017).\n\nBidders must meet the qualifications set out in the bidding documents and must submit their proposals through the Electronic Government Procurement system (e-GP) within the announced deadline.",
    },
    publishDate: "2026-07-20",
    deadline: "2026-08-20",
    fileUrl: "/downloads/egp-road-3.pdf",
    fileSize: "1.9 MB",
  },
  {
    id: "egp-02",
    title: {
      th: "ประกวดราคาจัดซื้อเครื่องคอมพิวเตอร์พร้อมอุปกรณ์ประกอบ",
      en: "E-bidding: computer equipment procurement",
    },
    refNo: { th: "ประกาศเลขที่ ฉ. 15/2569", en: "Notice No. 15/2026" },
    method: {
      th: "ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
      en: "Electronic bidding (e-bidding)",
    },
    department: { th: "กองคลัง", en: "Finance Division" },
    budget: { th: "950,000 บาท", en: "THB 950,000" },
    description: {
      th: "กองคลัง องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะประกวดราคาจัดซื้อเครื่องคอมพิวเตอร์พร้อมอุปกรณ์ประกอบ จำนวน 12 ชุด เพื่อใช้ในงานปฏิบัติราชการประจำวัน\n\nผู้ยื่นข้อเสนอต้องจัดทำเอกสารเสนอราคาและยื่นผ่านระบบ e-GP ตามเงื่อนไขในเอกสารประกวดราคาโดยเคร่งครัด",
      en: "The Finance Division of Thung Suk Subdistrict Administrative Organization intends to procure 12 sets of computers with accessories for day-to-day official work.\n\nBidders must prepare their proposals and submit them through the e-GP system, strictly following the conditions in the bidding documents.",
    },
    publishDate: "2026-07-28",
    deadline: "2026-08-25",
    fileUrl: "/downloads/egp-computers.pdf",
    fileSize: "640 KB",
  },
  {
    id: "egp-03",
    title: {
      th: "ประกาศเชิญชวนก่อสร้างอาคารเอนกประสงค์ หมู่ 5",
      en: "Invitation to bid: multipurpose building, Moo 5",
    },
    refNo: { th: "ประกาศเลขที่ ฉ. 18/2569", en: "Notice No. 18/2026" },
    method: { th: "สอบราคา", en: "Price quotation" },
    department: { th: "กองช่าง", en: "Public Works Division" },
    budget: { th: "2,400,000 บาท", en: "THB 2,400,000" },
    description: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข ขอเชิญผู้รับเหมาที่มีคุณสมบัติครบถ้วน ยื่นข้อเสนอราคาจ้างก่อสร้างอาคารเอนกประสงค์ หมู่ที่ 5 ขนาดกว้าง 12 เมตร ยาว 24 เมตร พร้อมอุปกรณ์ประกอบ\n\nกำหนดรับฟังคำชี้แจงและยื่นซองสอบราคา ณ งานพัสดุ กองคลัง ภายในเวลาราชการ ตามวันเวลาที่ระบุในประกาศ",
      en: "Thung Suk Subdistrict Administrative Organization invites qualified contractors to submit price quotations for the construction of a multipurpose building at Moo 5 (12 m × 24 m) with associated works.\n\nA pre-bid clarification session will be held and sealed quotation envelopes must be submitted at the Supplies Section, Finance Division, during office hours on the dates specified in the notice.",
    },
    publishDate: "2026-08-03",
    deadline: "2026-08-30",
    fileUrl: "/downloads/egp-multipurpose-building.pdf",
    fileSize: "2.1 MB",
  },
  {
    id: "egp-04",
    title: {
      th: "ประกาศจัดซื้อครุภัณฑ์สำนักงาน (โต๊ะ–เก้าอี้ปฏิบัติงาน)",
      en: "Procurement of office furniture (desks & chairs)",
    },
    refNo: { th: "ประกาศเลขที่ ฉ. 20/2569", en: "Notice No. 20/2026" },
    method: { th: "วิธีเฉพาะเจาะจง", en: "Specific method" },
    department: { th: "สำนักปลัด", en: "Office of the Clerk" },
    budget: { th: "480,000 บาท", en: "THB 480,000" },
    description: {
      th: "สำนักปลัด องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะจัดซื้อครุภัณฑ์สำนักงาน ได้แก่ โต๊ะและเก้าอี้ปฏิบัติงาน จำนวน 30 ชุด เพื่อทดแทนของเดิมที่ชำรุดและจัดให้เพียงพอต่อบุคลากร\n\nการจัดซื้อครั้งนี้ใช้วิธีเฉพาะเจาะจง ตามระเบียบกระทรวงการคลังว่าด้วยการจัดซื้อจัดจ้างและการบริหารพัสดุภาครัฐ พ.ศ. 2560",
      en: "The Office of the Clerk of Thung Suk Subdistrict Administrative Organization intends to purchase 30 sets of office desks and chairs to replace worn-out furniture and ensure adequate provision for staff.\n\nThis purchase follows the specific method under the Ministry of Finance regulations on public procurement and supplies administration B.E. 2560 (2017).",
    },
    publishDate: "2026-08-10",
    deadline: "2026-09-05",
    fileUrl: "/downloads/egp-office-furniture.pdf",
    fileSize: "980 KB",
  },
];



export const mockArchiveReports: ArchiveReport[] = [
  {
    id: "ita-2569",
    fiscalYear: 2569,
    title: {
      th: "รายงานผลการประเมิน ITA ประจำปีงบประมาณ พ.ศ. 2569",
      en: "ITA Assessment Report — FY 2026",
    },
    fileUrl: "/downloads/o33-ita-report-2569.pdf",
    fileSize: "3.4 MB",
    publishDate: "2026-07-22",
    score: 86.4,
  },
  {
    id: "ita-2568",
    fiscalYear: 2568,
    title: {
      th: "รายงานผลการประเมิน ITA ประจำปีงบประมาณ พ.ศ. 2568",
      en: "ITA Assessment Report — FY 2025",
    },
    fileUrl: "/downloads/o33-ita-report-2568.pdf",
    fileSize: "3.1 MB",
    publishDate: "2025-07-18",
    score: 81.2,
  },
  {
    id: "ita-2567",
    fiscalYear: 2567,
    title: {
      th: "รายงานผลการประเมิน ITA ประจำปีงบประมาณ พ.ศ. 2567",
      en: "ITA Assessment Report — FY 2024",
    },
    fileUrl: "/downloads/o33-ita-report-2567.pdf",
    fileSize: "2.9 MB",
    publishDate: "2024-07-15",
    score: 78.5,
  },
  {
    id: "ita-2566",
    fiscalYear: 2566,
    title: {
      th: "รายงานผลการประเมิน ITA ประจำปีงบประมาณ พ.ศ. 2566",
      en: "ITA Assessment Report — FY 2023",
    },
    fileUrl: "/downloads/o33-ita-report-2566.pdf",
    fileSize: "2.7 MB",
    publishDate: "2023-07-20",
    score: 74.0,
  },
];

export const mockIndicators: ItaIndicator[] = [
  // O1–O9 · Basic organisation info
  { itaCode: "O1", title: { th: "โครงสร้างองค์กร", en: "Organizational structure" }, group: "basic", status: "published", score: 100 },
  { itaCode: "O2", title: { th: "ข้อมูลผู้บริหาร", en: "Executive information" }, group: "basic", status: "published", score: 100 },
  { itaCode: "O3", title: { th: "อำนาจหน้าที่", en: "Powers & duties" }, group: "basic", status: "published", score: 95 },
  { itaCode: "O4", title: { th: "แผนพัฒนาท้องถิ่น", en: "Local development plan" }, group: "basic", status: "published", score: 90 },
  { itaCode: "O5", title: { th: "นโยบายการบริหารองค์กร", en: "Executive policies" }, group: "basic", status: "published", score: 88 },
  { itaCode: "O6", title: { th: "กฎหมายที่เกี่ยวข้อง", en: "Applicable laws" }, group: "basic", status: "published", score: 86 },
  { itaCode: "O7", title: { th: "ข่าวประชาสัมพันธ์", en: "News & announcements" }, group: "basic", status: "published", score: 92 },
  { itaCode: "O8", title: { th: "รายงานการรับ–จ่ายเงิน", en: "Receipts & expenditure report" }, group: "basic", status: "published", score: 85 },
  { itaCode: "O9", title: { th: "แผนการใช้จ่ายเงินงบประมาณ", en: "Budget expenditure plan" }, group: "basic", status: "published", score: 83 },
  // O10–O17 · Procurement
  { itaCode: "O10", title: { th: "แผนการจัดซื้อจัดจ้างรายปี", en: "Annual procurement plan" }, group: "procurement", status: "published", score: 95 },
  { itaCode: "O11", title: { th: "ประกาศเผยแพร่แผนจัดซื้อจัดจ้าง", en: "Procurement plan publication" }, group: "procurement", status: "published", score: 90 },
  { itaCode: "O12", title: { th: "แผนการจัดซื้อจัดจ้างประจำปีงบประมาณ", en: "Fiscal-year procurement plan" }, group: "procurement", status: "published", score: 95 },
  { itaCode: "O13", title: { th: "ประกาศราคากลางโครงการก่อสร้าง", en: "Estimated price announcement" }, group: "procurement", status: "published", score: 82 },
  { itaCode: "O14", title: { th: "ราคากลางและการคำนวณราคากลาง", en: "Estimated price calculation" }, group: "procurement", status: "published", score: 78 },
  { itaCode: "O15", title: { th: "บันทึกรายงานผลการพิจารณาจัดซื้อจัดจ้าง", en: "Bid evaluation record" }, group: "procurement", status: "published", score: 82 },
  { itaCode: "O16", title: { th: "รายงานผลการจัดซื้อจัดจ้าง", en: "Procurement results report" }, group: "procurement", status: "published", score: 80 },
  { itaCode: "O17", title: { th: "การเปิดเผยข้อมูลจัดซื้อจัดจ้างรายไตรมาส", en: "Quarterly procurement disclosure" }, group: "procurement", status: "published", score: 84 },
  // O18–O26 · HR & operations
  { itaCode: "O18", title: { th: "ข้อมูลอัตรากำลัง", en: "Staffing information" }, group: "hr", status: "published", score: 84 },
  { itaCode: "O19", title: { th: "การบริหารทรัพยากรบุคคล", en: "HR administration" }, group: "hr", status: "published", score: 81 },
  { itaCode: "O20", title: { th: "ข้อมูลอัตรากำลังบุคลากร", en: "Personnel data" }, group: "hr", status: "published", score: 75 },
  { itaCode: "O21", title: { th: "หลักเกณฑ์การบริหารและพัฒนาทรัพยากรบุคคล", en: "HR development criteria" }, group: "hr", status: "published", score: 79 },
  { itaCode: "O22", title: { th: "การประเมินผลการปฏิบัติงาน", en: "Performance evaluation" }, group: "hr", status: "published", score: 77 },
  { itaCode: "O23", title: { th: "แผนอัตรากำลัง 3 ปี", en: "3-year staffing plan" }, group: "hr", status: "published", score: 82 },
  { itaCode: "O24", title: { th: "คู่มือการปฏิบัติงานของหน่วยงาน", en: "Work manual" }, group: "hr", status: "published", score: 83 },
  { itaCode: "O25", title: { th: "คู่มือการให้บริการประชาชน", en: "Public service handbook" }, group: "hr", status: "published", score: 85 },
  { itaCode: "O26", title: { th: "รายงานการบริหารความเสี่ยง", en: "Risk management report" }, group: "hr", status: "published", score: 80 },
  // O27–O41 · Integrity & anti-corruption
  { itaCode: "O27", title: { th: "แนวปฏิบัติการป้องกันการทุจริต", en: "Anti-corruption guidelines" }, group: "integrity", status: "published", score: 88 },
  { itaCode: "O28", title: { th: "นโยบายคุณธรรมและความโปร่งใส", en: "Integrity & transparency policy" }, group: "integrity", status: "published", score: 93 },
  { itaCode: "O29", title: { th: "การเสริมสร้างวัฒนธรรมความโปร่งใส", en: "Transparency culture building" }, group: "integrity", status: "published", score: 87 },
  { itaCode: "O30", title: { th: "แผนปฏิบัติการป้องกันการทุจริต", en: "Anti-corruption action plan" }, group: "integrity", status: "published", score: 90 },
  { itaCode: "O31", title: { th: "รายงานผลการดำเนินงานตามแผนป้องกันการทุจริต", en: "Anti-corruption plan report" }, group: "integrity", status: "published", score: 84 },
  { itaCode: "O32", title: { th: "การประเมินความเสี่ยงการทุจริต", en: "Corruption risk assessment" }, group: "integrity", status: "published", score: 86 },
  { itaCode: "O33", title: { th: "รายงานผลการประเมินคุณธรรมและความโปร่งใส", en: "ITA assessment report" }, group: "integrity", status: "published", score: 92 },
  // O34 demonstrates the sidebar's custom redirect URL: the disclosure lives
  // on the dedicated complaint e-service, so the sidebar links there instead
  // of the /ita/o34 post page (remove to restore the default link).
  { itaCode: "O34", title: { th: "ช่องทางการร้องเรียน", en: "Complaint channels" }, group: "integrity", status: "published", score: 80, redirectUrl: "/eservices/requests-complaints" },
  { itaCode: "O35", title: { th: "ข้อมูลสถิติการจัดการข้อร้องเรียน", en: "Complaint statistics" }, group: "integrity", status: "published", score: 76 },
  { itaCode: "O36", title: { th: "การจัดการข้อร้องเรียน", en: "Complaint management" }, group: "integrity", status: "published", score: 79 },
  { itaCode: "O37", title: { th: "ช่องทางการเข้าถึงข้อมูลข่าวสาร", en: "Information access channels" }, group: "integrity", status: "published", score: 88 },
  { itaCode: "O38", title: { th: "การปรับปรุงระบบการทำงาน", en: "Work improvement" }, group: "integrity", status: "published", score: 78 },
  { itaCode: "O39", title: { th: "ช่องทางการแจ้งเบาะแสการทุจริต", en: "Whistleblowing channels" }, group: "integrity", status: "published", score: 70 },
  { itaCode: "O40", title: { th: "มาตรการคุ้มครองผู้แจ้งเบาะแส", en: "Whistleblower protection" }, group: "integrity", status: "published", score: 83 },
  { itaCode: "O41", title: { th: "การประเมินจริยธรรมของเจ้าหน้าที่รัฐ", en: "State official ethics assessment" }, group: "integrity", status: "published", score: 86 },
];

/**
 * The full mock news feed — the hand-authored posts above (`baseMockNews`)
 * plus one generated ITA disclosure post per indicator (O1–O41). Declared
 * here, after `mockIndicators`/`mockDocuments`, because the builder reads
 * them at module load (a `const` is in the temporal dead zone before its
 * declaration — the spread can't run inside the literal above).
 */
export const mockNews: NewsItem[] = [
  ...baseMockNews,
  ...buildItaDisclosurePosts(),
];

export const mockStats: OrgStats = {
  indicatorsTotal: 41,
  documentsTotal: 41,
  downloadsTotal: 12480,
  transparencyScore: 86.4,
};

/**
 * e-Services per the LAO e-Service menu structure: Citizen Services,
 * Business Services, and Tracking & Support. Status badges and guidance
 * (prerequisites, fees, processing time) follow the e-Service Design
 * Guidelines.
 */
export const mockEServices: EService[] = [
  {
    id: "es-01",
    slug: "tax-payment",
    code: "ES-01",
    icon: "receipt",
    serviceUrl: "https://tax.thungsuk.go.th",
    manualUrl: "/eservices/tax-payment",
    sortOrder: 1,
    title: {
      th: "ชำระภาษีท้องถิ่นออนไลน์",
      en: "Pay local taxes online",
    },
    shortDesc: {
      th: "ชำระภาษีที่ดินและสิ่งปลูกสร้าง และภาษีป้าย ผ่าน QR PromptPay ได้ทันที",
      en: "Pay land & building and signage taxes instantly via QR PromptPay.",
    },
    description: {
      th: "บริการชำระภาษีที่ดินและสิ่งปลูกสร้าง และภาษีป้าย ผ่านช่องทางออนไลน์ ไม่ต้องเดินทางมาที่สำนักงาน ระบบรองรับการยืนยันตัวตนด้วย ThaID และออกใบเสร็จอิเล็กทรอนิกส์ให้ทันที",
      en: "Pay land & building and signage taxes online without visiting the office. The service supports ThaID national digital ID verification and issues an e-receipt instantly.",
    },
    category: "citizen",
    status: "online",
    audience: { th: "ประชาชนทั่วไป", en: "Citizens" },
    fees: { th: "ตามอัตราภาษีที่กฎหมายกำหนด", en: "As prescribed by law" },
    processingTime: {
      th: "ชำระได้ทันที ใบเสร็จภายใน 1 วันทำการ",
      en: "Instant payment; receipt within 1 business day",
    },
    prerequisites: [
      { th: "เลขประจำตัวผู้เสียภาษี หรือเลขที่บัญชีภาษี", en: "Taxpayer ID or tax account number" },
      { th: "บัญชีธนาคารพร้อม QR PromptPay", en: "Bank account enabled for QR PromptPay" },
    ],
    steps: [
      {
        title: { th: "ยืนยันตัวตน", en: "Verify your identity" },
        desc: { th: "เข้าสู่ระบบด้วยบัญชี ThaID หรือระบุเลขประจำตัวผู้เสียภาษี", en: "Sign in with ThaID or enter your taxpayer ID." },
      },
      {
        title: { th: "ตรวจสอบยอดภาษี", en: "Check the amount due" },
        desc: { th: "ระบบแสดงภาระภาษีที่ดินและสิ่งปลูกสร้าง หรือภาษีป้ายประจำปี", en: "The system shows your annual land & building or signage tax due." },
      },
      {
        title: { th: "ชำระเงินและดาวน์โหลดใบเสร็จ", en: "Pay and download your receipt" },
        desc: { th: "สแกน QR PromptPay เพื่อชำระเงิน แล้วดาวน์โหลดใบเสร็จอิเล็กทรอนิกส์", en: "Scan the QR PromptPay code to pay, then download your e-receipt." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-02",
    slug: "waste-fee",
    code: "ES-02",
    icon: "trash",
    serviceUrl: "https://waste.thungsuk.go.th",
    manualUrl: "/eservices/waste-fee",
    sortOrder: 2,
    title: {
      th: "ชำระค่าธรรมเนียมเก็บขยะและสิ่งปฏิกูล",
      en: "Pay waste & sanitation fees",
    },
    shortDesc: {
      th: "ชำระค่าธรรมเนียมขยะรายปีผ่านออนไลน์ พร้อมตรวจสอบยอดค้างชำระ",
      en: "Pay your annual waste collection fee online and check outstanding balances.",
    },
    description: {
      th: "ประชาชนสามารถชำระค่าธรรมเนียมการเก็บขนขยะมูลฝอยและสิ่งปฏิกูลประจำปีได้ทางออนไลน์ ตรวจสอบยอดค้างชำระตามบ้านเลขที่ และรับหลักฐานการชำระเงินได้ทันที",
      en: "Residents can pay the annual waste collection and sanitation fee online, check outstanding balances by house number, and receive proof of payment immediately.",
    },
    category: "citizen",
    status: "online",
    audience: { th: "ครัวเรือนในเขตตำบล", en: "Households in the subdistrict" },
    fees: { th: "ตามอัตราที่สภา อบต. กำหนด", en: "Per the council-approved rate" },
    processingTime: {
      th: "ชำระได้ทันที หลักฐานการชำระทันที", en: "Instant payment and confirmation",
    },
    prerequisites: [
      { th: "เลขที่บ้านในเขตบริการของ อบต.", en: "House number in the TSAO service area" },
    ],
    steps: [
      {
        title: { th: "ค้นหาบ้านเลขที่", en: "Find your house number" },
        desc: { th: "ระบุเลขที่บ้านเพื่อตรวจสอบยอดค่าธรรมเนียม", en: "Enter your house number to view the fee due." },
      },
      {
        title: { th: "ชำระเงิน", en: "Pay" },
        desc: { th: "ชำระผ่าน QR PromptPay หรือบัตรเครดิต/เดบิต", en: "Pay via QR PromptPay or credit/debit card." },
      },
      {
        title: { th: "รับหลักฐาน", en: "Get confirmation" },
        desc: { th: "ดาวน์โหลดใบเสร็จและบันทึกไว้เพื่อการตรวจสอบ", en: "Download your receipt and keep it for reference." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-03",
    slug: "welfare-registration",
    code: "ES-03",
    icon: "heart",
    serviceUrl: "https://welfare.thungsuk.go.th",
    manualUrl: "/eservices/welfare-registration",
    sortOrder: 3,
    title: {
      th: "ลงทะเบียนสวัสดิการสังคม",
      en: "Register for social welfare",
    },
    shortDesc: {
      th: "ลงทะเบียนเบี้ยยังชีพผู้สูงอายุ ผู้พิการ และเงินอุดหนุนเด็กแรกเกิด",
      en: "Register for elderly, disability and newborn child grants.",
    },
    description: {
      th: "ยื่นคำขอรับเบี้ยยังชีพผู้สูงอายุ เบี้ยความพิการ และเงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด ผ่านระบบออนไลน์ โดยเจ้าหน้าที่จะติดต่อกลับเพื่อนัดหมายยืนยันเอกสารตามขั้นตอน",
      en: "Apply online for elderly allowance, disability allowance and newborn child support grants. Staff will contact you to schedule an in-person document verification step.",
    },
    category: "citizen",
    status: "hybrid",
    audience: { th: "ผู้สูงอายุ ผู้พิการ ผู้ปกครองเด็กแรกเกิด", en: "Elderly, persons with disabilities, parents of newborns" },
    fees: { th: "ไม่มีค่าธรรมเนียม", en: "Free of charge" },
    processingTime: {
      th: "ภายใน 15 วันทำการหลังตรวจสอบเอกสาร", en: "Within 15 business days after document verification",
    },
    prerequisites: [
      { th: "บัตรประจำตัวประชาชนผู้ยื่นคำขอ", en: "Applicant's national ID card" },
      { th: "ทะเบียนบ้านในเขต อบต. ทุ่งสุข", en: "House registration in the Thung Suk TSAO area" },
    ],
    steps: [
      {
        title: { th: "กรอกแบบฟอร์มออนไลน์", en: "Complete the online form" },
        desc: { th: "กรอกข้อมูลผู้ยื่นคำขอและแนบเอกสารที่จำเป็น", en: "Fill in the applicant details and attach required documents." },
      },
      {
        title: { th: "นัดยืนยันเอกสาร", en: "Confirm documents in person" },
        desc: { th: "เจ้าหน้าที่นัดหมายเพื่อตรวจสอบเอกสารต้นฉบับ", en: "Staff schedule an appointment to verify original documents." },
      },
      {
        title: { th: "รับผลการอนุมัติ", en: "Receive the decision" },
        desc: { th: "ติดตามสถานะคำขอผ่านระบบ e-Tracking", en: "Track your application status via e-Tracking." },
      },
    ],
    documents: [
      { th: "สำเนาบัตรประชาชน", en: "Copy of national ID card" },
      { th: "สำเนาทะเบียนบ้าน", en: "Copy of house registration" },
      { th: "เอกสารอื่นตามประเภทสวัสดิการ", en: "Other documents per welfare type" },
    ],
    thaId: true,
  },
  {
    id: "es-04",
    slug: "requests-complaints",
    code: "ES-04",
    icon: "megaphone",
    serviceUrl: "https://citizen.thungsuk.go.th",
    manualUrl: "/eservices/requests-complaints",
    sortOrder: 4,
    title: {
      th: "แจ้งเรื่องร้องเรียนและคำขอทั่วไป",
      en: "General requests & complaints",
    },
    shortDesc: {
      th: "แจ้งตัดแต่งต้นไม้ ซ่อมไฟส่องสว่าง หรือร้องเรียนปัญหาสาธารณะ พร้อมติดตามผล",
      en: "Report tree trimming, streetlight repairs or public issues — and track progress.",
    },
    description: {
      th: "ประชาชนสามารถแจ้งคำขอหรือเรื่องร้องเรียนด้านสาธารณูปโภค เช่น การตัดแต่งกิ่งไม้ การซ่อมไฟส่องสว่างสาธารณะ หรือถนนชำรุด พร้อมแนบรูปถ่ายและติดตามสถานะการดำเนินการได้จากระบบ",
      en: "Citizens can submit requests or complaints about public utilities — such as tree trimming, streetlight repairs or damaged roads — attach photos, and track handling status in the system.",
    },
    category: "citizen",
    status: "online",
    audience: { th: "ประชาชนทั่วไป", en: "Citizens" },
    fees: { th: "ไม่มีค่าธรรมเนียม", en: "Free of charge" },
    processingTime: {
      th: "ตอบรับภายใน 3 วันทำการ", en: "Acknowledged within 3 business days",
    },
    prerequisites: [
      { th: "ตำแหน่งที่ตั้งของปัญหา (แผนที่หรือที่อยู่)", en: "Problem location (map pin or address)" },
    ],
    steps: [
      {
        title: { th: "แจ้งเรื่อง", en: "Submit the request" },
        desc: { th: "ระบุประเภทปัญหา ตำแหน่ง และแนบรูปถ่าย", en: "Choose the issue type, location and photos." },
      },
      {
        title: { th: "รับเลขติดตาม", en: "Get a tracking number" },
        desc: { th: "ระบบออกเลขอ้างอิงสำหรับติดตามความคืบหน้า", en: "A reference number is issued for tracking." },
      },
      {
        title: { th: "ติดตามผล", en: "Track progress" },
        desc: { th: "ติดตามสถานะการดำเนินการผ่านช่องทาง e-Tracking", en: "Follow the handling status via e-Tracking." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-05",
    slug: "business-license",
    code: "ES-05",
    icon: "briefcase",
    serviceUrl: "https://license.thungsuk.go.th",
    manualUrl: "/eservices/business-license",
    sortOrder: 5,
    title: {
      th: "ใบอนุญาตประกอบกิจการที่เป็นอันตรายต่อสุขภาพ",
      en: "Health & safety business licence",
    },
    shortDesc: {
      th: "ยื่นขอใบอนุญาตร้านอาหาร ร้านค้า อู่ซ่อมรถ และกิจการอื่นที่เข้าข่าย",
      en: "Apply for licences for food shops, retail stores, auto workshops and similar businesses.",
    },
    description: {
      th: "บริการยื่นคำขอใบอนุญาตประกอบกิจการที่เป็นอันตรายต่อสุขภาพ (ร้านอาหาร อู่ซ่อมรถ สถานที่จำหน่ายอาหาร ฯลฯ) ยื่นแบบออนไลน์ได้ แต่มักต้องมีการตรวจสถานที่ประกอบกิจการก่อนออกใบอนุญาต",
      en: "Apply for health-and-safety business licences (food establishments, auto workshops, food retailers, etc.). Applications can be submitted online; a site inspection is usually required before the licence is issued.",
    },
    category: "business",
    status: "inperson",
    audience: { th: "ผู้ประกอบการในพื้นที่", en: "Local business operators" },
    fees: {
      th: "ตามอัตราค่าธรรมเนียมใบอนุญาตในข้อบัญญัติ",
      en: "Per the licence fee schedule in local regulations",
    },
    processingTime: {
      th: "ภายใน 30 วันทำการหลังตรวจสถานที่", en: "Within 30 business days after the site inspection",
    },
    prerequisites: [
      { th: "สำเนาบัตรประชาชนผู้ยื่นคำขอ", en: "Copy of the applicant's ID card" },
      { th: "สำเนาทะเบียนบ้านหรือหลักฐานที่ตั้งกิจการ", en: "House registration or premises documents" },
      { th: "แผนผังสถานที่ประกอบกิจการ", en: "Floor plan of the premises" },
    ],
    steps: [
      {
        title: { th: "ยื่นคำขอออนไลน์", en: "Submit the application online" },
        desc: { th: "กรอกข้อมูลกิจการและแนบเอกสารประกอบ", en: "Provide business details and supporting documents." },
      },
      {
        title: { th: "ตรวจสถานที่", en: "Site inspection" },
        desc: { th: "เจ้าหน้าที่นัดตรวจสถานประกอบกิจการ ณ ที่ตั้ง", en: "Officers inspect the premises in person." },
      },
      {
        title: { th: "รับใบอนุญาต", en: "Receive the licence" },
        desc: { th: "ชำระค่าธรรมเนียมและรับใบอนุญาต ณ สำนักงาน", en: "Pay the fee and collect the licence at the office." },
      },
    ],
    documents: [
      { th: "สำเนาบัตรประชาชน", en: "Copy of ID card" },
      { th: "หลักฐานที่ตั้งกิจการ", en: "Premises documents" },
      { th: "แผนผังสถานที่", en: "Floor plan" },
    ],
    thaId: true,
  },
  {
    id: "es-06",
    slug: "building-permit",
    code: "ES-06",
    icon: "building",
    serviceUrl: "https://permit.thungsuk.go.th",
    manualUrl: "/eservices/building-permit",
    sortOrder: 6,
    title: {
      th: "ใบอนุญาตก่อสร้างและดัดแปลงอาคาร",
      en: "Building & construction permits",
    },
    shortDesc: {
      th: "ยื่นขออนุญาตก่อสร้าง ดัดแปลง รื้อถอน หรือเคลื่อนย้ายอาคาร",
      en: "Apply for permits to construct, alter, demolish or move buildings.",
    },
    description: {
      th: "ยื่นคำขออนุญาตก่อสร้าง ดัดแปลง รื้อถอน หรือเคลื่อนย้ายอาคารตามพระราชบัญญัติควบคุมอาคาร ยื่นเอกสารทางออนไลน์ได้ และนัดตรวจสอบหน้างานตามความจำเป็นของโครงการ",
      en: "Submit applications to construct, alter, demolish or relocate buildings under the Building Control Act. Documents can be filed online, with on-site inspections scheduled as needed.",
    },
    category: "business",
    status: "hybrid",
    audience: { th: "เจ้าของโครงการและผู้ประกอบการก่อสร้าง", en: "Project owners and construction businesses" },
    fees: {
      th: "ตามอัตราค่าธรรมเนียมในข้อบัญญัติท้องถิ่น", en: "Per the local fee schedule",
    },
    processingTime: {
      th: "ภายใน 45 วันทำการ หลังเอกสารครบถ้วน", en: "Within 45 business days after complete documents",
    },
    prerequisites: [
      { th: "โฉนดที่ดินหรือเอกสารสิทธิ์ที่ดิน", en: "Land title deed or proof of land rights" },
      { th: "แบบแปลนและรายการประกอบแบบ โดยวิศวกร/สถาปนิก", en: "Plans and specifications by an engineer/architect" },
    ],
    steps: [
      {
        title: { th: "ยื่นเอกสารออนไลน์", en: "File documents online" },
        desc: { th: "อัปโหลดแบบแปลน เอกสารสิทธิ์ และแบบฟอร์มคำขอ", en: "Upload plans, land documents and the application form." },
      },
      {
        title: { th: "ตรวจสอบเอกสาร", en: "Document review" },
        desc: { th: "เจ้าหน้าที่ตรวจสอบความครบถ้วนและเรียกชำระค่าธรรมเนียม", en: "Officers review completeness and collect the fee." },
      },
      {
        title: { th: "รับใบอนุญาต", en: "Receive the permit" },
        desc: { th: "ติดตามสถานะและนัดรับใบอนุญาต ณ สำนักงาน", en: "Track the status and collect the permit at the office." },
      },
    ],
    documents: [
      { th: "สำเนาเอกสารสิทธิ์ที่ดิน", en: "Copy of land title" },
      { th: "แบบแปลนและรายการประกอบแบบ", en: "Architectural/engineering plans" },
      { th: "หนังสือมอบอำนาจ (ถ้ามี)", en: "Power of attorney (if any)" },
    ],
    thaId: true,
  },
  {
    id: "es-07",
    slug: "track-application",
    code: "ES-07",
    icon: "search",
    serviceUrl: "https://citizen.thungsuk.go.th/track",
    manualUrl: "/eservices/track-application",
    sortOrder: 7,
    title: {
      th: "ติดตามสถานะคำขอ (e-Tracking)",
      en: "Track your application (e-Tracking)",
    },
    shortDesc: {
      th: "ตรวจสอบความคืบหน้าของคำขอด้วยเลขอ้างอิงหรือเลขบัตรประชาชน",
      en: "Check the progress of any application with a reference or ID number.",
    },
    description: {
      th: "ระบบติดตามสถานะคำขอแบบรวมศูนย์ ใช้เลขอ้างอิงจากใบตอบรับ หรือยืนยันตัวตนด้วย ThaID เพื่อดูความคืบหน้าของคำขอบริการต่าง ๆ เช่น สวัสดิการ ใบอนุญาต และเรื่องร้องเรียน",
      en: "A central application tracker. Use the reference number from your acknowledgement slip, or verify with ThaID, to see the progress of any service request — welfare, licences, complaints and more.",
    },
    category: "tracking",
    status: "online",
    audience: { th: "ผู้ยื่นคำขอทุกประเภท", en: "All applicants" },
    fees: { th: "ไม่มีค่าธรรมเนียม", en: "Free of charge" },
    processingTime: {
      th: "อัปเดตสถานะแบบเรียลไทม์", en: "Status updated in real time",
    },
    prerequisites: [
      { th: "เลขอ้างอิงคำขอ หรือบัญชี ThaID", en: "Application reference number or a ThaID account" },
    ],
    steps: [
      {
        title: { th: "ระบุข้อมูลคำขอ", en: "Enter request details" },
        desc: { th: "กรอกเลขอ้างอิงหรือยืนยันตัวตนด้วย ThaID", en: "Enter the reference number or sign in with ThaID." },
      },
      {
        title: { th: "ดูสถานะล่าสุด", en: "View the latest status" },
        desc: { th: "ระบบแสดงขั้นตอนปัจจุบันและผู้รับผิดชอบ", en: "The system shows the current stage and responsible officer." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-08",
    slug: "online-payment",
    code: "ES-08",
    icon: "credit-card",
    serviceUrl: "https://pay.thungsuk.go.th",
    manualUrl: "/eservices/online-payment",
    sortOrder: 8,
    title: {
      th: "ชำระเงินออนไลน์ (e-Payment)",
      en: "Pay online (e-Payment)",
    },
    shortDesc: {
      th: "ชำระค่าธรรมเนียมและค่าบริการทั้งหมดผ่าน QR PromptPay หรือบัตร",
      en: "Pay all fees and charges via QR PromptPay or card.",
    },
    description: {
      th: "ช่องทางชำระเงินออนไลน์กลางสำหรับค่าธรรมเนียมและค่าบริการทุกประเภทขององค์กร ผ่าน QR PromptPay บัตรเดบิต/เครดิต หรือช่องทางธนาคาร พร้อมออกใบเสร็จอิเล็กทรอนิกส์ทุกครั้ง",
      en: "A central online payment channel for every fee and charge of the organization — QR PromptPay, debit/credit card or bank channels — with an e-receipt issued every time.",
    },
    category: "tracking",
    status: "online",
    audience: { th: "ประชาชนและผู้ประกอบการ", en: "Citizens and businesses" },
    fees: {
      th: "ตามรายการที่เรียกเก็บ ไม่มีค่าธรรมเนียมธุรกรรมเพิ่ม", en: "Charges only; no additional transaction fees",
    },
    processingTime: {
      th: "ยืนยันเงินทันที", en: "Payment confirmed instantly",
    },
    prerequisites: [
      { th: "รหัสอ้างอิงการชำระเงินจากใบแจ้ง", en: "Payment reference from the notice" },
    ],
    steps: [
      {
        title: { th: "ระบุรหัสอ้างอิง", en: "Enter the reference" },
        desc: { th: "กรอกรหัสอ้างอิงจากใบแจ้งชำระเงิน", en: "Enter the reference from your payment notice." },
      },
      {
        title: { th: "เลือกช่องทางชำระเงิน", en: "Choose a payment channel" },
        desc: { th: "QR PromptPay บัตร หรือช่องทางธนาคาร", en: "QR PromptPay, card or bank channel." },
      },
      {
        title: { th: "รับใบเสร็จ", en: "Receive the receipt" },
        desc: { th: "ดาวน์โหลดใบเสร็จอิเล็กทรอนิกส์ทันที", en: "Download your e-receipt immediately." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-09",
    slug: "service-manuals",
    code: "O28",
    icon: "book",
    serviceUrl: "https://e-service.thungsuk.go.th",
    manualUrl: "/eservices/service-manuals",
    sortOrder: 9,
    title: {
      th: "คู่มือบริการและอัตราค่าธรรมเนียม",
      en: "Service manuals & fee schedules",
    },
    shortDesc: {
      th: "ดาวน์โหลดคู่มือการให้บริการและอัตราค่าธรรมเนียมทุกประเภท",
      en: "Download public service manuals and fee schedules for every service.",
    },
    description: {
      th: "รวบรวมคู่มือการให้บริการประชาชน ประกาศอัตราค่าธรรมเนียม และขั้นตอนการดำเนินการของทุกบริการในที่เดียว พร้อมให้ดาวน์โหลดเป็นเอกสาร PDF",
      en: "All public service manuals, fee schedule announcements and service procedures in one place, available for download as PDF documents.",
    },
    category: "tracking",
    status: "online",
    audience: { th: "ประชาชนและผู้ประกอบการ", en: "Citizens and businesses" },
    fees: { th: "ไม่มีค่าธรรมเนียม", en: "Free of charge" },
    processingTime: {
      th: "ดาวน์โหลดได้ทันที", en: "Available for immediate download",
    },
    prerequisites: [{ th: "—", en: "—" }],
    steps: [
      {
        title: { th: "เลือกคู่มือที่ต้องการ", en: "Choose a manual" },
        desc: { th: "ค้นหาจากหมวดบริการหรือชื่อเอกสาร", en: "Browse by service category or document name." },
      },
      {
        title: { th: "ดาวน์โหลดเอกสาร", en: "Download the document" },
        desc: { th: "ดาวน์โหลด PDF หรือเปิดอ่านออนไลน์ได้ทันที", en: "Download the PDF or read it online." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: false,
  },
];

/**
 * Theme Engine — active theme configuration (Phase 0/1).
 * The default `gov-royal` palette mirrors the exact oklch values in
 * `src/app/globals.css`, so injecting these tokens changes nothing visually;
 * `layout.sections` matches the current hardcoded homepage order in
 * `src/app/[lang]/page.tsx`. Swap `tokens`/`layout` to restyle the whole site.
 */
export const mockTheme: ThemeConfig = {
  orgType: "government",
  version: 1,
  tokens: {
    palette: {
      light: {
        primary: "oklch(0.46 0.15 262)",
        primaryForeground: "oklch(0.985 0.002 90)",
        secondary: "oklch(0.952 0.02 262)",
        secondaryForeground: "oklch(0.34 0.09 262)",
        accent: "oklch(0.957 0.03 90)",
        accentForeground: "oklch(0.42 0.09 84)",
        background: "oklch(0.988 0.004 90)",
        foreground: "oklch(0.25 0.05 258)",
        mutedForeground: "oklch(0.47 0.035 258)",
        gold: "oklch(0.77 0.13 84)",
        goldForeground: "oklch(0.34 0.08 84)",
        navy: "oklch(0.24 0.055 258)",
      },
      dark: {
        primary: "oklch(0.7 0.14 262)",
        primaryForeground: "oklch(0.13 0.025 258)",
        secondary: "oklch(0.29 0.045 258)",
        secondaryForeground: "oklch(0.94 0.008 90)",
        accent: "oklch(0.32 0.055 84)",
        accentForeground: "oklch(0.94 0.06 84)",
        background: "oklch(0.155 0.028 258)",
        foreground: "oklch(0.97 0.004 90)",
        mutedForeground: "oklch(0.85 0.014 258)",
        gold: "oklch(0.82 0.13 84)",
        goldForeground: "oklch(0.22 0.045 84)",
        navy: "oklch(0.125 0.025 258)",
      },
    },
    fontFamily: "noto-sans",
    fontHeading: "noto-serif",
    shape: "rounded",
  },
  layout: {
    heroStyle: "gov-slider",
    sections: [
      { id: "sec-stats", type: "stats", visible: true, order: 1 },
      { id: "sec-eservices", type: "e-service-grid", visible: true, order: 2 },
      { id: "sec-news", type: "announcements", visible: true, order: 3 },
      { id: "sec-open-data", type: "open-data", visible: true, order: 4 },
      { id: "sec-ita", type: "gov-ita", visible: true, order: 5 },
    ],
  },
};

/**
 * Default homepage layout for corporate presets (Theme Engine Phase 4):
 * search-centric hero + the four corporate sections. The editor applies this
 * when a corporate preset is picked, swapping the gov blocks off the page.
 */
const CORPORATE_HOME_LAYOUT: NonNullable<ThemePreset["layout"]> = {
  heroStyle: "search-centric",
  sections: [
    { id: "sec-features", type: "features", visible: true, order: 1 },
    { id: "sec-testimonials", type: "testimonials", visible: true, order: 2 },
    { id: "sec-pricing", type: "pricing", visible: true, order: 3 },
    { id: "sec-contact-map", type: "contact-map", visible: true, order: 4 },
  ],
};

/**
 * Theme Engine — selectable token presets (Phase 1).
 * 2 government + 2 corporate + 2 high-contrast (WCAG) palettes. Consumed by
 * the theme editor (Phase 3) via `getThemePresets()`; the layout only reads
 * `mockTheme`. Corporate presets carry `layout` (Phase 4) so picking one
 * swaps the homepage to the corporate section stack.
 */
export const mockThemePresets: ThemePreset[] = [
  {
    id: "gov-royal",
    label: { th: "ราชการคลาสสิก (น้ำเงินราชวงศ์)", en: "Classic Government (Royal Blue)" },
    orgType: "government",
    tokens: mockTheme.tokens,
  },
  {
    id: "gov-forest",
    label: { th: "ราชการเขียวป่าไม้", en: "Government Forest Green" },
    orgType: "government",
    tokens: {
      palette: {
        light: {
          primary: "#1b5e20",
          primaryForeground: "#ffffff",
          secondary: "#eff6ef",
          secondaryForeground: "#1b5e20",
          accent: "#e8f5e9",
          accentForeground: "#1b5e20",
          background: "#fafbf7",
          foreground: "#1f2937",
          mutedForeground: "#5b6b5e",
          gold: "#d4af37",
          goldForeground: "#4d3f0a",
          navy: "#0f2d14",
        },
        dark: {
          primary: "#81c784",
          primaryForeground: "#0f2d14",
          secondary: "#1e3a22",
          secondaryForeground: "#e8f5e9",
          accent: "#2e4a33",
          accentForeground: "#c8e6c9",
          background: "#0d1510",
          foreground: "#ecf4ee",
          mutedForeground: "#b8c9bc",
          gold: "#e0c060",
          goldForeground: "#3a3010",
          navy: "#081008",
        },
      },
      fontFamily: "sarabun",
      fontHeading: "sarabun",
      shape: "rounded",
    },
  },
  {
    id: "corp-indigo",
    label: { th: "องค์กรธุรกิจ อินดิโก้โมเดิร์น", en: "Corporate Indigo Modern" },
    orgType: "corporate",
    layout: CORPORATE_HOME_LAYOUT,
    tokens: {
      palette: {
        light: {
          primary: "#4f46e5",
          primaryForeground: "#ffffff",
          secondary: "#eef2ff",
          secondaryForeground: "#312e81",
          accent: "#c2410c",
          accentForeground: "#ffffff",
          background: "#ffffff",
          foreground: "#0f172a",
          mutedForeground: "#64748b",
          gold: "#f59e0b",
          goldForeground: "#3b2a05",
          navy: "#1e1b4b",
        },
        dark: {
          primary: "#818cf8",
          primaryForeground: "#1e1b4b",
          secondary: "#312e81",
          secondaryForeground: "#e0e7ff",
          accent: "#fb923c",
          accentForeground: "#1c0a00",
          background: "#0b1020",
          foreground: "#f1f5f9",
          mutedForeground: "#94a3b8",
          gold: "#fbbf24",
          goldForeground: "#2b1d05",
          navy: "#14122e",
        },
      },
      fontFamily: "kanit",
      fontHeading: "kanit",
      shape: "rounded",
    },
  },
  {
    id: "corp-emerald",
    label: { th: "องค์กรธุรกิจ เอเมอรัลด์", en: "Corporate Emerald" },
    orgType: "corporate",
    layout: CORPORATE_HOME_LAYOUT,
    tokens: {
      palette: {
        light: {
          primary: "#047857",
          primaryForeground: "#ffffff",
          secondary: "#ecfdf5",
          secondaryForeground: "#064e3b",
          accent: "#b45309",
          accentForeground: "#ffffff",
          background: "#fcfdfc",
          foreground: "#111827",
          mutedForeground: "#6b7280",
          gold: "#d97706",
          goldForeground: "#422006",
          navy: "#022c22",
        },
        dark: {
          primary: "#34d399",
          primaryForeground: "#022c22",
          secondary: "#064e3b",
          secondaryForeground: "#d1fae5",
          accent: "#fbbf24",
          accentForeground: "#451a03",
          background: "#0b1412",
          foreground: "#ecfdf5",
          mutedForeground: "#9ca3af",
          gold: "#fbbf24",
          goldForeground: "#451a03",
          navy: "#04120e",
        },
      },
      fontFamily: "prompt",
      fontHeading: "prompt",
      shape: "rounded",
    },
  },
  {
    id: "hc-yellow-black",
    label: { th: "คอนทราสต์สูง ดำ–เหลือง", en: "High Contrast Black & Yellow" },
    orgType: "government",
    tokens: {
      palette: {
        light: {
          primary: "#ffd60a",
          primaryForeground: "#000000",
          secondary: "#1a1a1a",
          secondaryForeground: "#ffffff",
          accent: "#ffd60a",
          accentForeground: "#000000",
          background: "#000000",
          foreground: "#ffffff",
          mutedForeground: "#d4d4d4",
          gold: "#ffd60a",
          goldForeground: "#000000",
          navy: "#000000",
        },
        dark: {
          primary: "#ffd60a",
          primaryForeground: "#000000",
          secondary: "#262626",
          secondaryForeground: "#ffffff",
          accent: "#ffd60a",
          accentForeground: "#000000",
          background: "#000000",
          foreground: "#ffffff",
          mutedForeground: "#e5e5e5",
          gold: "#ffd60a",
          goldForeground: "#000000",
          navy: "#000000",
        },
      },
      fontFamily: "noto-sans",
      fontHeading: "noto-serif",
      shape: "sharp",
    },
  },
  {
    id: "hc-white-black",
    label: { th: "คอนทราสต์สูง ขาว–ดำ", en: "High Contrast White & Black" },
    orgType: "government",
    tokens: {
      palette: {
        light: {
          primary: "#0000ee",
          primaryForeground: "#ffffff",
          secondary: "#f0f0f0",
          secondaryForeground: "#000000",
          accent: "#0000ee",
          accentForeground: "#ffffff",
          background: "#ffffff",
          foreground: "#000000",
          mutedForeground: "#1a1a1a",
          gold: "#0000ee",
          goldForeground: "#ffffff",
          navy: "#000000",
        },
        dark: {
          primary: "#66b0ff",
          primaryForeground: "#000000",
          secondary: "#262626",
          secondaryForeground: "#ffffff",
          accent: "#66b0ff",
          accentForeground: "#000000",
          background: "#000000",
          foreground: "#ffffff",
          mutedForeground: "#d4d4d4",
          gold: "#66b0ff",
          goldForeground: "#000000",
          navy: "#000000",
        },
      },
      fontFamily: "noto-sans",
      fontHeading: "noto-serif",
      shape: "sharp",
    },
  },
  {
    id: "cc-catppuccin",
    label: { th: "Catppuccin (Mocha × Latte)", en: "Catppuccin (Mocha × Latte)" },
    orgType: "government",
    tokens: {
      palette: {
        light: {
          primary: "#1e66f5",
          primaryForeground: "#ffffff",
          secondary: "#e6e9ef",
          secondaryForeground: "#4c4f69",
          accent: "#8839ef",
          accentForeground: "#ffffff",
          background: "#eff1f5",
          foreground: "#4c4f69",
          mutedForeground: "#6c6f85",
          gold: "#fe640b",
          goldForeground: "#3a2b04",
          navy: "#5c5f77",
        },
        dark: {
          primary: "#89b4fa",
          primaryForeground: "#11111b",
          secondary: "#313244",
          secondaryForeground: "#cdd6f4",
          accent: "#cba6f7",
          accentForeground: "#11111b",
          background: "#1e1e2e",
          foreground: "#cdd6f4",
          mutedForeground: "#a6adc8",
          gold: "#fab387",
          goldForeground: "#2f1a05",
          navy: "#181825",
        },
      },
      fontFamily: "sarabun",
      fontHeading: "sarabun",
      shape: "rounded",
    },
  },
  {
    id: "cc-amethyst-haze",
    label: { th: "Amethyst Haze (ม่วงอมเทา)", en: "Amethyst Haze" },
    orgType: "government",
    tokens: {
      palette: {
        light: {
          primary: "#7c3aed",
          primaryForeground: "#ffffff",
          secondary: "#f3e8ff",
          secondaryForeground: "#581c87",
          accent: "#a21caf",
          accentForeground: "#ffffff",
          background: "#faf9ff",
          foreground: "#2e1065",
          mutedForeground: "#6d28d9",
          gold: "#c2410c",
          goldForeground: "#ffffff",
          navy: "#4c1d95",
        },
        dark: {
          primary: "#a78bfa",
          primaryForeground: "#1e1b4b",
          secondary: "#2e1065",
          secondaryForeground: "#ddd6fe",
          accent: "#e879f9",
          accentForeground: "#3b0764",
          background: "#17131f",
          foreground: "#ede9fe",
          mutedForeground: "#c4b5fd",
          gold: "#f59e0b",
          goldForeground: "#3b2405",
          navy: "#221a30",
        },
      },
      fontFamily: "prompt",
      fontHeading: "prompt",
      shape: "rounded",
    },
  },
  {
    id: "cc-cosmic-night",
    label: { th: "Cosmic Night (ราตรีอวกาศ)", en: "Cosmic Night" },
    orgType: "government",
    tokens: {
      palette: {
        light: {
          primary: "#4338ca",
          primaryForeground: "#ffffff",
          secondary: "#eef2ff",
          secondaryForeground: "#312e81",
          accent: "#7c3aed",
          accentForeground: "#ffffff",
          background: "#fbfaff",
          foreground: "#1e1b4b",
          mutedForeground: "#5b21b6",
          gold: "#b45309",
          goldForeground: "#ffffff",
          navy: "#312e81",
        },
        dark: {
          primary: "#818cf8",
          primaryForeground: "#1e1b4b",
          secondary: "#1e1b4b",
          secondaryForeground: "#c7d2fe",
          accent: "#a78bfa",
          accentForeground: "#171224",
          background: "#0f0f23",
          foreground: "#e0e7ff",
          mutedForeground: "#a5b4fc",
          gold: "#fbbf24",
          goldForeground: "#3b2a05",
          navy: "#0b0b1a",
        },
      },
      fontFamily: "kanit",
      fontHeading: "kanit",
      shape: "rounded",
    },
  },
  {
    id: "cc-graphite",
    label: { th: "Graphite (เทามินิมอล)", en: "Graphite Minimal" },
    orgType: "government",
    tokens: {
      palette: {
        light: {
          primary: "#334155",
          primaryForeground: "#ffffff",
          secondary: "#f4f4f5",
          secondaryForeground: "#27272a",
          accent: "#52525b",
          accentForeground: "#ffffff",
          background: "#fafafa",
          foreground: "#18181b",
          mutedForeground: "#52525b",
          gold: "#a16207",
          goldForeground: "#ffffff",
          navy: "#27272a",
        },
        dark: {
          primary: "#a1a1aa",
          primaryForeground: "#18181b",
          secondary: "#27272a",
          secondaryForeground: "#d4d4d8",
          accent: "#71717a",
          accentForeground: "#fafafa",
          background: "#09090b",
          foreground: "#fafafa",
          mutedForeground: "#a1a1aa",
          gold: "#f59e0b",
          goldForeground: "#3b2a05",
          navy: "#18181b",
        },
      },
      fontFamily: "noto-sans",
      fontHeading: "noto-serif",
      shape: "sharp",
    },
  },
  {
    id: "cc-ocean-breeze",
    label: { th: "Ocean Breeze (สมุทรเย็น)", en: "Ocean Breeze" },
    orgType: "government",
    tokens: {
      palette: {
        light: {
          primary: "#0e7490",
          primaryForeground: "#ffffff",
          secondary: "#ecfeff",
          secondaryForeground: "#164e63",
          accent: "#155e75",
          accentForeground: "#ffffff",
          background: "#f6fbfc",
          foreground: "#083344",
          mutedForeground: "#155e75",
          gold: "#b45309",
          goldForeground: "#ffffff",
          navy: "#164e63",
        },
        dark: {
          primary: "#22d3ee",
          primaryForeground: "#083344",
          secondary: "#164e63",
          secondaryForeground: "#a5f3fc",
          accent: "#38bdf8",
          accentForeground: "#082f3c",
          background: "#0b1418",
          foreground: "#e0f7fa",
          mutedForeground: "#67e8f9",
          gold: "#fbbf24",
          goldForeground: "#3b2a05",
          navy: "#082f3c",
        },
      },
      fontFamily: "sarabun",
      fontHeading: "sarabun",
      shape: "rounded",
    },
  },
];

/**
 * Theme Engine Phase 4 — mock content for the corporate homepage sections
 * (features / testimonials / pricing). Bilingual; section chrome (eyebrow /
 * title / subtitle) lives in the dictionaries, item copy lives here. Fetched
 * only via `getCorporateContent()` in `src/lib/data-service.ts`.
 */
export const mockCorporateContent: CorporateContent = {
  features: [
    {
      id: "feat-transparency",
      title: { th: "ความโปร่งใสครบวงจร", en: "Full transparency" },
      desc: {
        th: "เปิดเผยข้อมูลสำคัญขององค์กรทุกด้าน ตั้งแต่งบประมาณ การจัดซื้อจัดจ้าง ไปจนถึงผลการดำเนินงาน ตรวจสอบได้ทุกเวลา",
        en: "Key organizational data — budgets, procurement, performance — disclosed and verifiable at any time.",
      },
    },
    {
      id: "feat-digital",
      title: { th: "บริการดิจิทัลครบวงจร", en: "Digital services" },
      desc: {
        th: "ยื่นคำขอ ชำระค่าธรรมเนียม และติดตามสถานะได้ออนไลน์ ไม่ต้องเดินทางมาเสียเวลาที่สำนักงาน",
        en: "Submit requests, pay fees and track status online — no need to visit the office.",
      },
    },
    {
      id: "feat-open-data",
      title: { th: "ข้อมูลเปิดและชุดข้อมูล API", en: "Open data & APIs" },
      desc: {
        th: "ชุดข้อมูลมาตรฐานพร้อม API สำหรับนักพัฒนาและหน่วยงานที่ต้องการนำข้อมูลไปใช้ต่อ",
        en: "Standardized datasets with APIs for developers and organizations that want to reuse the data.",
      },
    },
    {
      id: "feat-accessibility",
      title: { th: "เข้าถึงได้ทุกกลุ่ม", en: "Accessible by design" },
      desc: {
        th: "รองรับการปรับขนาดตัวอักษร โหมดคอนทราสต์สูง และการใช้งานผ่านแป้นพิมพ์ตามมาตรฐาน WCAG 2.1",
        en: "Text scaling, high-contrast mode and keyboard navigation per WCAG 2.1.",
      },
    },
    {
      id: "feat-security",
      title: { th: "ปลอดภัยและเคารพความเป็นส่วนตัว", en: "Secure & private" },
      desc: {
        th: "ข้อมูลส่วนบุคคลถูกจัดเก็บอย่างปลอดภัยตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)",
        en: "Personal data is stored securely and handled under the PDPA.",
      },
    },
    {
      id: "feat-support",
      title: { th: "ทีมงานพร้อมช่วยเหลือ", en: "Dedicated support" },
      desc: {
        th: "เจ้าหน้าที่พร้อมให้คำปรึกษาและช่วยเหลือตลอดเวลาทำการ ทั้งทางโทรศัพท์ อีเมล และช่องทางออนไลน์",
        en: "Staff are available during office hours by phone, email and online channels.",
      },
    },
  ],
  testimonials: [
    {
      id: "testimonial-1",
      quote: {
        th: "ค้นหาข้อมูลเอกสารได้ง่ายมาก แค่นั่งที่บ้านก็ตรวจสอบงบประมาณของตำบลได้ทั้งหมด รู้สึกว่าเป็นองค์กรที่น่าเชื่อถือจริงๆ",
        en: "Finding documents is so easy — I can review the whole subdistrict budget from home. A truly trustworthy organization.",
      },
      author: { th: "คุณสมชาย วงษ์ดี", en: "Somchai Wongdee" },
      role: { th: "ประชาชนในพื้นที่", en: "Local resident" },
    },
    {
      id: "testimonial-2",
      quote: {
        th: "ประกาศจัดซื้อจัดจ้างเปิดเผยครบถ้วน มีเอกสารให้ดาวน์โหลดทุกขั้นตอน ทำให้ผู้ประกอบการรายเล็กอย่างผมมีโอกาสแข่งขันอย่างเป็นธรรม",
        en: "Procurement notices are fully published with downloadable documents at every step — small businesses like mine get a fair chance to compete.",
      },
      author: { th: "คุณปราณี ศรีสุวรรณ", en: "Pranee Srisuwan" },
      role: { th: "ผู้ประกอบการรายย่อย", en: "Small business owner" },
    },
    {
      id: "testimonial-3",
      quote: {
        th: "การร่วมทำงานกับทีมงานราบรื่นมาก ข้อมูลเปิดเผย ตรงเวลา และพร้อมรับฟังข้อเสนอแนะจากภาคประชาสังคมอย่างจริงใจ",
        en: "Working with the team has been smooth — data is open, on time, and they genuinely listen to civil-society feedback.",
      },
      author: { th: "คุณกมลชนก ใจดี", en: "Kamonchanok Jaidee" },
      role: { th: "ตัวแทนเครือข่ายภาคประชาสังคม", en: "Civil-society network representative" },
    },
  ],
  pricing: [
    {
      id: "tier-free",
      name: { th: "ประชาชน", en: "Resident" },
      price: { th: "ฟรี", en: "Free" },
      description: {
        th: "สำหรับประชาชนทั่วไปที่ต้องการติดตามข้อมูลข่าวสารและใช้บริการพื้นฐาน",
        en: "For residents who want to follow announcements and use basic services.",
      },
      features: [
        { th: "เข้าถึงข้อมูลเปิดทั้งหมด", en: "Access to all open data" },
        { th: "ดาวน์โหลดเอกสารราชการ", en: "Download official documents" },
        { th: "ติดตามประกาศจัดซื้อจัดจ้าง", en: "Track procurement notices" },
        { th: "รับการแจ้งเตือนผ่านเว็บพุช", en: "Web push notifications" },
      ],
      popular: false,
    },
    {
      id: "tier-business",
      name: { th: "ผู้ประกอบการ", en: "Business" },
      price: { th: "฿2,900 / ปี", en: "฿2,900 / yr" },
      description: {
        th: "สำหรับผู้ประกอบการที่ต้องการติดตามประมูลและนำข้อมูลไปใช้ประกอบการตัดสินใจ",
        en: "For businesses that follow tenders and use the data for decisions.",
      },
      features: [
        { th: "ทุกอย่างในแพ็กเกจประชาชน", en: "Everything in the Resident plan" },
        { th: "การแจ้งเตือนประกวดราคาตามหมวดหมู่", en: "Category-based tender alerts" },
        { th: "ดาวน์โหลดชุดข้อมูลแบบดิบ (CSV)", en: "Raw dataset downloads (CSV)" },
        { th: "เข้าถึงรายงานการจัดซื้อจัดจ้างย้อนหลัง", en: "Historical procurement reports" },
      ],
      popular: true,
    },
    {
      id: "tier-enterprise",
      name: { th: "องค์กร / หน่วยงาน", en: "Organization" },
      price: { th: "ตามตกลง", en: "Custom" },
      description: {
        th: "สำหรับหน่วยงานที่ต้องการเชื่อมต่อข้อมูลและบริการผ่าน API หรือความร่วมมือเชิงลึก",
        en: "For agencies that need API integrations or deeper collaboration.",
      },
      features: [
        { th: "ทุกอย่างในแพ็กเกจผู้ประกอบการ", en: "Everything in the Business plan" },
        { th: "การเข้าถึง API และเอกสารประกอบ", en: "API access with documentation" },
        { th: "ผู้ประสานงานโดยเฉพาะ", en: "Dedicated account manager" },
        { th: "ข้อตกลงระดับหน่วยงาน (MOU)", en: "Organization-level agreement (MOU)" },
      ],
      popular: false,
    },
  ],
};

/* ==========================================================================
   Dynamic pages (refactorCode/schema.md §2 — dynamic_pages)
   ========================================================================== */

/**
 * Demo dynamic pages — the `about` page, same content as the `db:seed`
 * navigation module (`src/db/seed/navigation.ts`) so demo mode and the
 * seeded database render identically. `layoutNodes` is a serialized Craft.js
 * tree consumed by `PageRenderer` (src/components/builder/page-renderer.tsx).
 */
export const mockDynamicPages = [
  {
    slug: "about",
    title: { th: "เกี่ยวกับองค์กร", en: "About the organization" },
    metaDescription: {
      th: "ข้อมูลหน่วยงาน อบต. ทุ่งสุข",
      en: "Information about Thung Suk Subdistrict Administrative Organization",
    },
    layoutNodes: {
      ROOT: {
        type: { resolvedName: "ContainerNode" },
        nodes: ["container-hello"],
        props: {},
        displayName: "Container",
        custom: {},
        hidden: false,
        linkedNodes: {},
        parent: null,
      },
      "container-hello": {
        type: { resolvedName: "ContainerNode" },
        nodes: [],
        props: { padding: "p-8", className: "" },
        displayName: "Container",
        custom: {},
        hidden: false,
        linkedNodes: {},
        parent: "ROOT",
      },
    },
    contentBlocks: [
      {
        id: "blk-about-text",
        type: "text",
        title: { th: "เกี่ยวกับเรา", en: "About us" },
        content: {
          th: "อบต. ทุ่งสุข เป็นหน่วยงานบริหารราชการส่วนท้องถิ่น มุ่งเน้นความโปร่งใสและการมีส่วนร่วมของประชาชน",
          en: "Thung Suk Subdistrict Administrative Organization is a local government unit focused on transparency and citizen participation.",
        },
        orderIndex: 0,
      },
      {
        id: "blk-about-accordion",
        type: "accordion",
        title: { th: "วิสัยทัศน์", en: "Vision" },
        content: {
          th: "องค์กรปกครองส่วนท้องถิ่นที่มีธรรมาภิบาล บริการประชาชนอย่างทั่วถึง",
          en: "A good-governance local government serving all citizens.",
        },
        orderIndex: 1,
      },
    ] satisfies DynamicBlock[],
    isPublished: true,
  },
];

/* ==========================================================================
   Org chart (org_chart_nodes)
   ========================================================================== */

/**
 * Demo-mode org chart — mirrors `src/db/seed/org-chart.ts` (the same tree a
 * seeded database serves), so demo mode and a seeded DB render identically.
 * Served by `GET /api/org-chart` when no database rows exist. The shape
 * matches the API's `OrgChartApiNode`; ids/parentIds mirror the seed's
 * serial ids (root 1 → deputy 2 / secretary 3 → divisions 4–8).
 */
export const mockOrgChartNodes = [
  {
    id: "1",
    position: { x: 0, y: 0 },
    data: {
      name: {
        th: "นายกองค์การบริหารส่วนตำบลทุ่งสุขา",
        en: "Mayor of Thung Suk Subdistrict Administrative Organization",
      },
      role: { th: "ผู้บริหารสูงสุด", en: "Chief executive" },
      parentId: null,
      sortOrder: 0,
      imageUrl: null,
    },
  },
  {
    id: "2",
    position: { x: 220, y: 120 },
    data: {
      name: { th: "รองนายกองค์การบริหารส่วนตำบล", en: "Deputy Mayor" },
      role: { th: "ฝ่ายการเมือง", en: "Political side" },
      parentId: 1,
      sortOrder: 1,
      imageUrl: null,
    },
  },
  {
    id: "3",
    position: { x: 440, y: 120 },
    data: {
      name: {
        th: "ปลัดองค์การบริหารส่วนตำบล",
        en: "Permanent Secretary of the TSAO",
      },
      role: { th: "หัวหน้าฝ่ายข้าราชการประจำ", en: "Head of the permanent staff" },
      parentId: 1,
      sortOrder: 2,
      imageUrl: null,
    },
  },
  {
    id: "4",
    position: { x: 220, y: 240 },
    data: {
      name: { th: "สำนักปลัด อบต.", en: "Office of the Permanent Secretary" },
      role: { th: "หัวหน้าสำนักปลัด", en: "Chief of the Secretariat" },
      parentId: 2,
      sortOrder: 1,
      imageUrl: null,
    },
  },
  {
    id: "5",
    position: { x: 440, y: 240 },
    data: {
      name: { th: "กองคลัง", en: "Finance Division" },
      role: { th: "ผู้อำนวยการกองคลัง", en: "Director of the Finance Division" },
      parentId: 2,
      sortOrder: 2,
      imageUrl: null,
    },
  },
  {
    id: "6",
    position: { x: 660, y: 240 },
    data: {
      name: { th: "กองช่าง", en: "Public Works Division" },
      role: { th: "ผู้อำนวยการกองช่าง", en: "Director of the Public Works Division" },
      parentId: 2,
      sortOrder: 3,
      imageUrl: null,
    },
  },
  {
    id: "7",
    position: { x: 880, y: 240 },
    data: {
      name: {
        th: "กองสาธารณสุขและสิ่งแวดล้อม",
        en: "Public Health & Environment Division",
      },
      role: {
        th: "ผู้อำนวยการกองสาธารณสุขฯ",
        en: "Director of the Public Health Division",
      },
      parentId: 2,
      sortOrder: 4,
      imageUrl: null,
    },
  },
  {
    id: "8",
    position: { x: 1100, y: 240 },
    data: {
      name: { th: "กองการศึกษา", en: "Education Division" },
      role: { th: "ผู้อำนวยการกองการศึกษา", en: "Director of the Education Division" },
      parentId: 2,
      sortOrder: 5,
      imageUrl: null,
    },
  },
];
