/**
 * OpenITA — Mock e-GP Procurement Announcements.
 * ⚠️ Do NOT import this file directly into UI components or pages.
 * Always go through `src/lib/data-service.ts`.
 */

import type { ProcurementItem } from "@/types/open-ita";

export const mockProcurementItems: ProcurementItem[] = [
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
