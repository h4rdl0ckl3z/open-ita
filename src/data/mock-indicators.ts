/**
 * OpenITA — Mock ITA Indicators (O1–O41).
 * ⚠️ Do NOT import this file directly into UI components or pages.
 * Always go through `src/lib/data-service.ts`.
 */

import type { ItaIndicator } from "@/types/ita";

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
