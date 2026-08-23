/**
 * OpenITA — Mock ITA Archive Reports.
 * ⚠️ Do NOT import this file directly into UI components or pages.
 * Always go through `src/lib/data-service.ts`.
 */

import type { ArchiveReport } from "@/types/open-ita";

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
