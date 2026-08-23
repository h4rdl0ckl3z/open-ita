/**
 * OpenITA — Mock Org Chart Nodes.
 * ⚠️ Do NOT import this file directly into UI components or pages.
 * Always go through `src/lib/data-service.ts`.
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
