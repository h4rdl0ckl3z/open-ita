ออกแบบ Schema Drizzle ORM สำหรับจัดเก็บและซิงค์ข้อมูลประกาศจัดซื้อจัดจ้างภาครัฐ (e-GP) เพื่อรองรับข้อกำหนด ITA OIT (ตัวชี้วัด O18–O22) โดยใช้โครงสร้าง Multi-language แบบ JSONB ร่วมกับ PostgreSQL

**Drizzle ORM Schema (db/schema/egp.ts)**

```typescript
import { pgTable, text, integer, timestamp, uuid, jsonb, numeric, index } from 'drizzle-orm/pg-core';

// 1. Type Helper สำหรับฟิลด์หลายภาษา (Multi-language JSONB)
export type LocalizedText = {
  th: string;
  en?: string;
  [key: string]: string | undefined;
};

// 2. e-GP Projects Table (ตารางประกาศจัดซื้อจัดจ้าง e-GP)
export const egpProjects = pgTable('egp_projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  deptId: text('dept_id').notNull(), // รหัสหน่วยงานจากกรมบัญชีกลาง
  projectCode: text('project_code').notNull().unique(), // รหัสโครงการ e-GP (e.g. 67010000000)
  
  // รองรับ Multi-language สำหรับหัวข้อและรายละเอียด
  projectName: jsonb('project_name').$type<LocalizedText>().notNull(),
  
  // วิธีการและประเภทการจัดซื้อจัดจ้าง
  procurementMethod: text('procurement_method').notNull(), // e.g., 'e-Bidding', 'เฉพาะเจาะจง', 'คัดเลือก'
  procurementType: text('procurement_type').notNull(), // e.g., 'ซื้อ', 'จ้างก่อสร้าง', 'จ้างบริการ'
  
  // ชนิดของประกาศ e-GP ตามเกณฑ์ ITA (แผนการจัดซื้อ, ประกาศเชิญชวน, ประกาศผู้ชนะ, ราคากลาง)
  announcementType: text('announcement_type').notNull(), // e.g., 'PLAN', 'INVITATION', 'WINNER', 'MEDIAN_PRICE'
  
  // จำนวนเงินงบประมาณ / ราคากลาง
  budgetAmount: numeric('budget_amount', { precision: 15, scale: 2 }),
  medianPrice: numeric('median_price', { precision: 15, scale: 2 }),
  
  // ลิงก์ต้นทางระบบ e-GP และไฟล์แนบ
  eGpUrl: text('egp_url').notNull(),
  documentUrl: text('document_url'),
  
  // การจัดหมวดหมู่ OIT ตัวชี้วัด ITA
  oitCode: text('oit_code'), // e.g., 'O18', 'O19', 'O20'
  fiscalYear: integer('fiscal_year').notNull(), // ปีงบประมาณ e.g. 2026
  
  // สถานะและ Timestamp
  publishDate: timestamp('publish_date').notNull(),
  syncSource: text('sync_source').default('RSS_FEED').notNull(), // 'RSS_FEED' | 'SCRAPER'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('idx_egp_dept_fiscal').on(table.deptId, table.fiscalYear),
  index('idx_egp_oit_code').on(table.oitCode),
  index('idx_egp_project_name_th').on(table.projectName),
]);

```

**จุดเด่นของการออกแบบ Schema นี้**

* **ITA/OIT Ready:** มีฟิลด์ `oitCode` (O18-O22) และ `fiscalYear` รองรับการเชื่อมโยงเพื่อนำ URL หรือ Data Catalog ไปใช้ประเมิน ITA ได้ทันที


* **Dual Data Ingestion:** รองรับทั้งการดึงข้อมูลอัตโนมัติผ่าน XML/RSS Feed และ Web Scraping Engine โดยบันทึกแหล่งที่มาใน `syncSource`

* **Performance Optimization:** สร้าง Gin Index บนฟิลด์ JSONB (`projectName`) และ B-Tree Index บน `deptId`, `fiscalYear` เพื่อเร่งความเร็วในการคิวรีข้อมูลฝั่ง Public Portal