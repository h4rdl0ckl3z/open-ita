# 🚀 README.md: Enterprise Web Portal & ITA Management System

> **ระบบบริหารจัดการเว็บไซต์องค์กร และระบบประเมินคุณธรรมและความโปร่งใส (ITA 41 ข้อ - OIT)**
> พัฒนาด้วยเทคโนโลยี Modern Full-Stack สถาปัตยกรรมระดับองค์กร ยืดหยุ่น ปลอดภัย และรองรับหลายภาษา (TH/EN)

---

## 🌟 จุดเด่นของระบบ (Key Features)

* **🎨 Modern Frontend Architecture:** ขับเคลื่อนด้วย **Next.js 15 (App Router)**, **React 19**, และ **Tailwind CSS v4**
* **📝 Enterprise Content Management:** บูรณาการ **Payload CMS v3 (Native Next.js)** พร้อม **Lexical Custom Block Layout Builder**
* **🔐 Advanced Authentication Engine:** ระบบยืนยันตัวตน **Better Auth Engine**
* **UUID v4 Enforcement:** บังคับใช้มาตรฐาน UUID v4 สำหรับ Primary Key ทุกตารางฝั่ง Auth
* **Multi-DB Drivers & ORM Adapters:** รองรับ SQLite, PostgreSQL, MySQL/MariaDB, MongoDB และ Prisma/Drizzle Adapters
* **Secret Rotation:** รองรับการหมุนเวียนคีย์ความปลอดภัยแบบไร้รอยต่อผ่าน `BETTER_AUTH_SECRETS`
* **Security Host Guard:** รองรับ Dynamic Wildcard Domain Matching (`trustedOrigins`, `allowedHosts`)


* **🌐 Native Multi-Language Engine (TH/EN):**
* รองรับการจัดการเนื้อหาและแสดงผล 2 ภาษา (ไทย - `th` / อังกฤษ - `en`) ทั้งส่วนหน้าเว็บและระบบ CMS Back-office
* ระบบ **Automatic Fallback Engine** สลับกลับภาษาไทยอัตโนมัติหากภาษาอังกฤษไม่มีข้อมูล


* **🏛️ ITA OIT 41-Item Module:** จัดเตรียมโครงสร้างรองรับการประเมิน ITA 41 ตัวชี้วัด (o1 - o41) ครบถ้วนตามเกณฑ์ภาครัฐ
* **🌱 Demo Mode & Modular Seed Engine:**
* **Demo Mode Switch (`DEMO_MODE=true`):** แสดงผลจาก Mock Datasets ทันทีโดยไม่ต้องเปิดฐานข้อมูล
* **Seed CLI (`npm run seed`):** ลงข้อมูลเริ่มต้น (Admin, หน้าเพจหลัก, ITA 41 ตัวชี้วัด 2 ภาษา) อัตโนมัติ


* **🖼️ Auto-WebP & Cloud Storage Engine:** แปลงไฟล์ภาพเป็น WebP อัตโนมัติด้วย `sharp` และจัดเก็บไฟล์สื่อบน **Cloudflare R2 / AWS S3**
* **♿ Accessibility & Dynamic Theme Engine:** รองรับมาตรฐาน **WCAG 2.1 AA** พร้อมโหมด High Contrast

---

## 🏗️ เทคโนโลยีที่ใช้ (Tech Stack)

| ส่วนงาน | เทคโนโลยีที่เลือกใช้ |
| --- | --- |
| **Framework & App Engine** | Next.js 15 (App Router / Server Actions / RSC) + React 19 |
| **Content Management** | Payload CMS v3 + Lexical Rich Text Editor |
| **Authentication** | Better Auth Engine v1.x (UUID v4 Strategy) |
| **Styling & Design System** | Tailwind CSS v4 (Dynamic Theme Tokens) |
| **Database Support** | SQLite (`better-sqlite3`), Postgres (`pg`), MySQL (`mysql2`), MongoDB (`mongodb`) |
| **Cloud Storage** | `@payloadcms/storage-s3` (Cloudflare R2 / AWS S3) |
| **Image Processing** | `sharp` (Automatic WebP Transformation) |

---

## 📁 โครงสร้างโปรเจกต์ (Directory Structure)

```text
.
├── src/
│   ├── app/                    # Next.js 15 App Router (Frontend & API)
│   ├── collections/            # Payload CMS Collections (Pages, Posts, Media, ITAMeasures)
│   ├── components/             # Dynamic UI & ITA Display Components
│   ├── lib/
│   │   ├── auth.ts             # Better Auth Configuration (UUID v4 & Multi-DB)
│   │   └── db.ts               # Dynamic Database Resolver Engine
│   ├── mock/                   # Static Mock Datasets (ใช้กับ DEMO_MODE=true)
│   └── scripts/
│       └── seed.ts             # Seed Data CLI Script (ITA 41 ข้อ & Admin Setup)
├── payload.config.ts           # Payload CMS Main Configuration (TH/EN & S3 Storage)
├── DOCS.md                     # คู่มือระบบและสถาปัตยกรรมฉบับสมบูรณ์
├── EXAMPLE_CODE.md             # โค้ดตัวอย่างการตั้งค่า Better Auth, Payload & UI
├── SCHEMA.md                   # สเปก Database Schema & UUID Primary Key
├── TECH_STACK.md               # รายละเอียดทางเทคโนโลยีอย่างเป็นทางการ
├── SEED_DATA.md                # สเปกชุดข้อมูลเริ่มต้นและการใช้งาน Seed Engine
├── package.json                # Dependencies & Scripts
└── .env.example                # ตัวอย่างการตั้งค่า Environment Variables

```

---

## ⚡ เริ่มต้นใช้งาน (Getting Started)

### 1. ติดตั้ง Dependencies

```bash
npm install

```

### 2. ตั้งค่า Environment Variables

คัดลอกไฟล์ `.env.example` เป็น `.env` และกำหนดค่าคีย์ความปลอดภัย:

```bash
cp .env.example .env

```

### 3. รัน Seed Data เติมข้อมูลเริ่มต้น (Admin & ITA 41 ข้อ)

```bash
npm run seed

```

### 4. เริ่มต้นสตรีมระบบในโหมด Development

```bash
npm run dev

```

เปิดเบราว์เซอร์ไปที่:

* **Frontend Portal:** [http://localhost:3000](http://localhost:3000)
* **Payload CMS Admin:** [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 🛠️ คำสั่งที่สำคัญ (CLI Commands)

| คำสั่ง | คำอธิบาย |
| --- | --- |
| `npm run dev` | เริ่มต้นรันเซิร์ฟเวอร์โหมด Development (Turbopack) |
| `npm run build` | คอมไพล์และสร้างชุดไฟล์ Production Build |
| `npm run start` | เริ่มต้นรันเซิร์ฟเวอร์โหมด Production |
| `npm run seed` | รันสคริปต์เติมข้อมูลเริ่มต้น (Admin, ITA 41 ตัวชี้วัด, หน้าเพจหลัก 2 ภาษา) |
| `npm run auth:generate` | สั่งสร้าง / อัปเดตสคีมาฐานข้อมูลสำหรับ Better Auth |

---

## 📚 เอกสารอ้างอิงโครงการ (Documentation Index)

* **[DOCS.md](./docs/DOCS.md):** คู่มือสถาปัตยกรรมระบบ สารบัญ 14 หัวข้อ
* **[EXAMPLE_CODE.md](./docs/EXAMPLE_CODE.md):** ตัวอย่างโค้ดระบบ Better Auth, Payload CMS Resolver, ITA Component & Seed Script
* **[SCHEMA.md](./docs/SCHEMA.md):** สเปกโครงสร้างฐานข้อมูล, UUID v4 Primary Key และ Field Mapping 2 ภาษา (TH/EN)
* **[TECH_STACK.md](./docs/TECH_STACK.md):** รายละเอียดและตารางเวอร์ชันเทคโนโลยีที่ใช้อย่างเป็นทางการ
* **[SEED_DATA.md](./docs/SEED_DATA.md):** รายละเอียดชุดข้อมูลเริ่มต้น การตั้งค่า Mock Data และคำสั่ง Seed CLI