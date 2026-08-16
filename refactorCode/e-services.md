ตารางหรือการจัดการ **E-Services** ถูกย้ายและเปลี่ยนรูปแบบการจัดเก็บไปเป็น **Dynamic CMS / Content Systems** เพื่อรองรับทั้งโครงสร้างเมนู เว็บพอร์ตัล และการประเมิน ITA/OIT โดยมีจุดหลักๆ ดังนี้ครับ:

---

### 1. ย้ายไปอยู่ในระบบ `sysNavigation` และ Dynamic Content (`dynamicPages` / `itaItems`)

แทนที่จะแยกเป็นตาราง `e_services` แบบเดี่ยว (Standalone Table) E-Services ถูกจัดรูปแบบให้เป็น **บริการอิเล็กทรอนิกส์/ลิงก์ภายนอก** ที่บริหารจัดการผ่าน Dynamic Schema:

* **ผ่าน Navigation & Portal Menu (`sysNavigation`)**: E-Service แต่ละตัว (เช่น ระบบยื่นคำร้องออนไลน์, ระบบชำระค่าธรรมเนียม) จะถูกเพิ่มเป็น Item/Node ภายใต้เมนู E-Service หลัก
* **ผ่าน ITA/OIT Items (`itaItems` / `itaItemContents`)**: เพื่อให้สอดคล้องกับการประเมิน ITA (ข้อ O28 - E-Service) ข้อมูลลิงก์บริการ ขั้นตอนการใช้งาน และสถิติ E-Service จะถูกจัดเก็บอยู่ในตารางเนื้อหา Dynamic เพื่อให้อัปเดตและส่ง URL ประเมินได้ง่าย

---

### 2. โครงสร้างตาราง E-Service ใน Dynamic Content Schema (`schema.ts`)

หากต้องการจัดเก็บเป็นตารางเฉพาะสำหรับ E-Services หรือ E-Service Directories เพื่อรองรับระบบพอร์ตัล สามารถใช้โครงสร้าง Drizzle ORM ดังนี้:

```typescript
import {
  pgTable,
  serial,
  varchar,
  text,
  boolean,
  integer,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";

export type LocalizedText = {
  th: string;
  en: string;
};

// ตารางจัดเก็บข้อมูลบริการ E-Service ของหน่วยงาน
export const eServices = pgTable("e_services", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }), // เช่น 'ES-01', 'O28'
  title: jsonb("title").$type<LocalizedText>().notNull(), // ชื่อบริการ (TH/EN)
  description: jsonb("description").$type<LocalizedText>(), // รายละเอียด/เงื่อนไขการใช้บริการ
  icon: varchar("icon", { length: 100 }), // ไอคอนแสดงผล
  serviceUrl: text("service_url").notNull(), // ลิงก์ไปยังระบบ E-Service จริง
  manualUrl: text("manual_url"), // ลิงก์ไฟล์/หน้าคู่มือการใช้งาน (สำคัญสำหรับ ITA O28)
  category: varchar("category", { length: 100 }), // หมวดหมู่บริการ (เช่น ชำระเงิน, ยื่นคำร้อง)
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

```

---

### 3. ข้อควรระวังในการตอบ E-Service สำหรับ ITA (OIT)

การย้ายหรือจัดทำหน้า E-Service ต้องคำนึงถึงเงื่อนไขเกณฑ์ ITA ดังนี้:

1. **ไม่ใช้ระบบจองคิวออนไลน์** มาตอบเป็น E-Service (เนื่องจากเป็นเพียงการอำนวยความสะดวกก่อนรับบริการจริง)
2. **ไม่ใช้ช่องทางดาวน์โหลดแบบฟอร์ม** มาตอบเป็น E-Service แล้วให้ประชาชนนำแบบฟอร์มมายื่นที่หน่วยงาน
3. **ต้องมีรายละเอียด/คู่มือแนะนำวิธีการใช้งานระบบ E-Service** ที่เข้าถึงได้ง่ายจากหน้าหลัก
4. **จัดทำสถิติผู้เข้าใช้บริการ (E-Service Statistics)** รายเดือน/รายไตรมาสแยกต่างหาก (ห้ามนำสถิติการเข้าชมเว็บหรือสถิติการรับส่งหนังสือมาใช้แทน)