# 📚 DOCS.md: คู่มือระบบและสถาปัตยกรรมฉบับสมบูรณ์ (System Architecture & Documentation)

> **Enterprise Web Portal & ITA Management System Specification**
> **Version:** 3.0.0 (2026 Production Specification)
> **Core Stack:** Payload CMS v3 | Next.js 15 (App Router) | Better Auth (Advanced UUID & Multi-DB Engine) | Tailwind CSS v4 | Multi-Database (SQLite / Postgres / MongoDB / MariaDB) | Multi-Language (TH/EN) | Dynamic Theme Engine | **Demo Mode & Seed Data Engine**

---

## 📖 สารบัญ (Table of Contents)

1. [ภาพรวมของระบบ (System Overview)](https://www.google.com/search?q=%231-%E0%B8%A0%E0%B8%B2%E0%B8%9E%E0%B8%A3%E0%B8%A7%E0%B8%A1%E0%B8%82%E0%B8%AD%E0%B8%87%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-system-overview)
2. [ภาพรวมสถาปัตยกรรม (Architecture Overview)](https://www.google.com/search?q=%232-%E0%B8%A0%E0%B8%B2%E0%B8%9E%E0%B8%A3%E0%B8%A7%E0%B8%A1%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%9B%E0%B8%B1%E0%B8%95%E0%B8%A2%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1-architecture-overview)
3. [เทคโนโลยีหลักและการเลือกใช้ Database (Multi-DB Architecture)](https://www.google.com/search?q=%233-%E0%B9%80%E0%B8%97%E0%B8%84%E0%B9%82%E0%B8%99%E0%B9%82%E0%B8%A5%E0%B8%A2%E0%B8%B5%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%81%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%80%E0%B8%A5%E0%B8%B7%E0%B8%AD%E0%B8%81%E0%B9%83%E0%B8%8A%E0%B9%89-database-multi-db-architecture)
4. [โครงสร้างไดเรกทอรี (Directory Structure)](https://www.google.com/search?q=%234-%E0%B9%82%E0%B8%84%E0%B8%A3%E0%B8%87%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87%E0%B9%84%E0%B8%94%E0%B9%80%E0%B8%A3%E0%B8%81%E0%B8%97%E0%B8%AD%E0%B8%A3%E0%B8%B5-directory-structure)
5. [ระบบ Demo Mode & Modular Mock Data](https://www.google.com/search?q=%235-%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-demo-mode--modular-mock-data)
6. [ระบบ Seed Data Engine (CLI & Admin API)](https://www.google.com/search?q=%236-%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-seed-data-engine-cli--admin-api)
7. [ระบบยืนยันตัวตน (Better Auth Advanced UUID & ORM Options)](https://www.google.com/search?q=%237-%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%A2%E0%B8%B7%E0%B8%99%E0%B8%A2%E0%B8%B1%E0%B8%99%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%95%E0%B8%99-better-auth-advanced-uuid--orm-options)
8. [การจัดการคลังสื่อและแปลงไฟล์ภาพ WebP อัตโนมัติ (Auto-WebP Media Engine)](https://www.google.com/search?q=%238-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%88%E0%B8%B1%E0%B8%94%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%84%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B8%AA%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B9%81%E0%B8%9B%E0%B8%A5%E0%B8%87%E0%B9%84%E0%B8%9F%E0%B8%A5%E0%B9%8C%E0%B8%A0%E0%B8%B2%E0%B8%9E-webp-%E0%B8%AD%E0%B8%B1%E0%B8%95%E0%B9%82%E0%B8%99%E0%B8%A1%E0%B8%B1%E0%B8%95%E0%B8%B4-auto-webp-media-engine)
9. [ระบบ Lexical Custom Layouts & Page Builder](https://www.google.com/search?q=%239-%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-lexical-custom-layouts--page-builder)
10. [ระบบ Dynamic Components Engine](https://www.google.com/search?q=%2310-%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-dynamic-components-engine)
11. [ระบบรองรับหลายภาษา (Multi-Language TH/EN Engine)](https://www.google.com/search?q=%2311-%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%A3%E0%B8%AD%E0%B8%87%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%AB%E0%B8%A5%E0%B8%B2%E0%B8%A2%E0%B8%A0%E0%B8%B2%E0%B8%A9%E0%B8%B2-multi-language-then-engine)
12. [ระบบ Theme Engine และ Accessibility Standards](https://www.google.com/search?q=%2312-%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-theme-engine-%E0%B9%81%E0%B8%A5%E0%B8%B0-accessibility-standards)
13. [ระบบประเมินคุณธรรมและความโปร่งใส (ITA OIT 41 ข้อ Module)](https://www.google.com/search?q=%2313-%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B9%80%E0%B8%A1%E0%B8%B4%E0%B8%99%E0%B8%84%E0%B8%B8%E0%B8%93%E0%B8%98%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%84%E0%B8%A7%E0%B8%B2%E0%B8%A1%E0%B9%82%E0%B8%9B%E0%B8%A3%E0%B9%88%E0%B8%87%E0%B9%83%E0%B8%AA-ita-oit-41-%E0%B8%82%E0%B9%89%E0%B8%AD-module)
14. [การตั้งค่าและการปรับใช้ระบบ (Environment Setup & Deployment)](https://www.google.com/search?q=%2314-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%95%E0%B8%B1%E0%B9%89%E0%B8%87%E0%B8%84%E0%B9%88%E0%B8%B2%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9B%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-environment-setup--deployment)

---

## 1. ภาพรวมของระบบ (System Overview)

ระบบบริหารจัดการเว็บไซต์องค์กรและระบบประเมิน ITA 41 ข้อ (Open Data Integrity and Transparency Assessment - OIT) พัฒนาขึ้นเพื่อตอบโจทย์องค์กรภาครัฐ รัฐวิสาหกิจ และองค์กรขนาดใหญ่ โดยใช้สถาปัตยกรรมแบบ Modern Full-Stack ที่มีความยืดหยุ่น ปลอดภัยสูง รองรับการสลับเปลี่ยนฐานข้อมูลแบบไร้รอยต่อ และจัดการเนื้อหาได้ 2 ภาษา (TH/EN) ครบวงจร

---

## 2. ภาพรวมสถาปัตยกรรม (Architecture Overview)

ระบบถูกออกแบบโดยแยกส่วนการทำงานอย่างชัดเจน (Modular & Loose Coupling Architecture):

* **Presentation Layer:** Next.js 15 App Router ร่วมกับ React 19 และ Tailwind CSS v4
* **Content Management Layer:** Payload CMS v3 (Native Next.js) สำหรับจัดการเนื้อหา หน้าเพจ ข่าวสาร และไฟล์สื่อ
* **Authentication Layer:** Better Auth แบบ Multi-DB / ORM Adapter พร้อมฟีเจอร์บังคับใช้ UUID v4 ทุกตาราง
* **Database Layer:** สลับการใช้งานระหว่าง SQLite, PostgreSQL, MongoDB และ MySQL/MariaDB ผ่านค่า `.env`
* **Storage Layer:** บริหารจัดการไฟล์ผ่าน S3 Storage Provider (Cloudflare R2 / AWS S3) ร่วมกับ Auto-WebP Processing

---

## 3. เทคโนโลยีหลักและการเลือกใช้ Database (Multi-DB Architecture)

ระบบรองรับการสลับ Database Engine ผ่านค่า `DATABASE_TYPE` ใน `.env`:

* **`sqlite`**: เหมาะสำหรับ Local Development, Testing หรือ Demo Mode
* **`postgres`**: เหมาะสำหรับ Enterprise Production Environment
* **`mongodb`**: เหมาะสำหรับโครงสร้างข้อมูลแบบ Document-based Scale-out
* **`mariadb` / `mysql**`: เหมาะสำหรับระบบที่ต้องทำงานร่วมกับโครงสร้างพื้นฐานเดิมขององค์กร

---

## 4. โครงสร้างไดเรกทอรี (Directory Structure)

```text
.
├── src/
│   ├── app/                    # Next.js 15 App Router Routes (Frontend & Admin)
│   │   ├── (app)/              # Frontend Web Portal Routes (รองรับ i18n /th/ และ /en/)
│   │   ├── (payload)/          # Payload CMS Admin Panel Routes
│   │   └── api/                # API Endpoints (Auth, Seed, Webhooks)
│   ├── collections/            # Payload CMS Collections (Pages, Posts, Media, ITAMeasures)
│   ├── components/             # Reusable Dynamic React UI Components
│   ├── lib/
│   │   ├── auth.ts             # Better Auth Configuration (UUID v4 & Multi-DB)
│   │   └── db.ts               # Payload CMS Dynamic DB Resolver Engine
│   ├── mock/                   # Modular Mock Datasets (ใช้กับ DEMO_MODE=true)
│   └── scripts/
│       └── seed.ts             # Seed Data CLI Script (ITA 41 ข้อ & Setup)
├── payload.config.ts           # Payload CMS Main Configuration (TH/EN & S3)
├── .env.example
├── README.md
├── DOCS.md
├── EXAMPLE_CODE.md
├── SCHEMA.md
├── TECH_STACK.md
├── SEED_DATA.md
└── package.json

```

---

## 5. ระบบ Demo Mode & Modular Mock Data

เมื่อตั้งค่า `DEMO_MODE=true` ใน `.env` ระบบจะดึงข้อมูลจากชุด Mock Data ใน `src/mock/` มาแสดงผลแทนการอ่านข้อมูลจากฐานข้อมูลจริงทันที ช่วยให้ผู้พัฒนาและฝ่ายที่เกี่ยวข้องสามารถทดสอบ UI/UX และการสลับภาษา (TH/EN) ได้อย่างรวดเร็วโดยไม่ต้องเตรียมฐานข้อมูล

---

## 6. ระบบ Seed Data Engine (CLI & Admin API)

ระบบมาพร้อมกับเอนจินเตรียมข้อมูลเริ่มต้น (Seed Data Engine) สำหรับสร้างข้อมูลตัวอย่าง เช่น บัญชี Super Admin, โครงสร้างหน้าเพจหลัก (Home, About, ITA, Contact), และดัชนีประเมิน ITA ครบทั้ง 41 ตัวชี้วัด 2 ภาษา (TH/EN):

```bash
npm run seed

```

---

## 7. ระบบยืนยันตัวตน (Better Auth Advanced UUID & ORM Options)

ระบบใช้ **Better Auth Engine** ในการจัดการ Session และการพิสูจน์ตัวตน:

* **Advanced UUID v4 Engine:** ปรับแต่ง `advanced.generateId` โดยใช้ Node.js Native Crypto Module (`randomUUID()`) บังคับใช้มาตรฐาน UUID v4 รูปแบบ `xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx` สำหรับทุกตาราง Auth (`user`, `session`, `account`, `verification`)
* **Multi-DB Drivers & ORM Adapters:**
* Direct Drivers: `better-sqlite3`, `pg`, `mysql2`, `mongodb`
* Dedicated ORM Adapters: `@better-auth/prisma-adapter`, `@better-auth/drizzle-adapter`


* **Secret Rotation Engine:** รองรับการหมุนเวียน Secret Key ผ่าน `BETTER_AUTH_SECRETS`
* **Dynamic Base URL & Security Guard:** รองรับ Dynamic Wildcard Domain Matching ผ่าน `allowedHosts` และ `trustedOrigins`
* **Schema Generation CLI:** คำสั่งสร้างหรืออัปเดตสคีมาฐานข้อมูล:
```bash
npm run auth:generate
# หรือ
npx auth@latest generate

```



---

## 8. การจัดการคลังสื่อและแปลงไฟล์ภาพ WebP อัตโนมัติ (Auto-WebP Media Engine)

ระบบประมวลผลไฟล์ภาพด้วย `sharp` โดยเมื่อมีการอัปโหลดภาพเข้าสู่ระบบ คลังสื่อจะทำการแปลงไฟล์ภาพเป็นฟอร์แมต WebP อัตโนมัติ พร้อมปรับย่อขนาดหลายระดับ (Thumbnail, Card, Desktop) และจัดเก็บใน Cloudflare R2 / AWS S3 ผ่าน `@payloadcms/storage-s3`

---

## 9. ระบบ Lexical Custom Layouts & Page Builder

ใช้ `@payloadcms/richtext-lexical` เป็นเอนจินหลักในการสร้างเนื้อหา สนับสนุนการแทรก Custom Layout Blocks เช่น Hero Banners, Card Grids, Accordions, และ ITA Documents Table ช่วยให้แอดมินสร้างและแก้ไขหน้าเพจได้อย่างอิสระ

---

## 10. ระบบ Dynamic Components Engine

ส่วนแสดงผล Frontend ถูกออกแบบแบบ Dynamic Component Rendering ที่ทำการเลือกและแสดงผล UI Component ตามข้อมูลสคีมาที่ถูกส่งมาจาก Payload CMS หรือ Mock Data Engine ช่วยลดการเขียนโค้ด UI แบบ Hardcode

---

## 11. ระบบรองรับหลายภาษา (Multi-Language TH/EN Engine)

ระบบถูกออกแบบให้รองรับการใช้งาน 2 ภาษาหลัก ได้แก่ ภาษาไทย (`th`) และ ภาษาอังกฤษ (`en`) ทั้งในส่วนหน้าเว็บแสดงผล (Frontend UI) และส่วนผู้ดูแลระบบ (Payload CMS Back-office):

1. **Payload CMS Localization Strategy:**
* กำหนด `locales: ['th', 'en']` และ `defaultLocale: 'th'` ใน Payload Configuration
* กำหนด `localized: true` ใน Collections เช่น `pages`, `posts`, `ita-measures` เพื่อให้ Admin สามารถกรอกข้อมูลทั้ง 2 ภาษาแยกจากกันได้อย่างสมบูรณ์
* **Automatic Fallback Engine:** เมื่อ Field ภาษาอังกฤษไม่มีข้อมูล ระบบจะแสดงผล Fallback เป็นภาษาไทยอัตโนมัติ


2. **Frontend Dynamic i18n Routing:**
* ใช้ Next.js Locale Matching รองรับ URL Pattern เช่น `/th/...`, `/en/...`
* มี Component สลับภาษา (`LanguageSwitcher`) ที่สลับ Locale Path ได้อย่างราบรื่น



---

## 12. ระบบ Theme Engine และ Accessibility Standards

พัฒนา UI ตามมาตรฐาน Web Content Accessibility Guidelines (**WCAG 2.1 Level AA**) และออกแบบ Tailwind CSS v4 Theme Engine ที่รองรับการเปลี่ยนโทนสีประจำองค์กร (Brand Primary/Secondary Color) และเปิดให้ผู้ใช้ปรับโหมดความต่างสีสูง (High Contrast Mode) สำหรับผู้พิการทางสายตา

---

## 13. ระบบประเมินคุณธรรมและความโปร่งใส (ITA OIT 41 ข้อ Module)

จัดเตรียมโมดูลสำหรับจัดการและเปิดเผยข้อมูลสาธารณะตามดัชนีการประเมิน ITA (Open Data Integrity and Transparency Assessment - OIT) ทั้ง 41 ตัวชี้วัด จัดกลุ่มเนื้อหา 5 กลุ่มหลัก:

1. **ข้อมูลพื้นฐานองค์กร (o1 - o9)**
2. **การบริหารงานและการใช้จ่ายงบประมาณ (o10 - o17)**
3. **การบริหารและพัฒนาทรัพยากรบุคคล (o18 - o24)**
4. **การจัดการเรื่องร้องเรียนและส่งเสริมความโปร่งใส (o25 - o33)**
5. **การป้องกันการทุจริตและประมวลจริยธรรม (o34 - o41)**

---

## 14. การตั้งค่าและการปรับใช้ระบบ (Environment Setup & Deployment)

### 14.1 ตัวอย่างไฟล์ `.env.example`

```env
# Application & Base URL Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
PAYLOAD_SECRET=YOUR_COMPLEX_PAYLOAD_SECRET_KEY

# Demo Mode Switch
DEMO_MODE=true

# Database Adapter Selection: sqlite | postgres | mongodb | mariadb
DATABASE_TYPE=sqlite
DATABASE_URI=file:./payload.db

# Better Auth Configuration & Secret Rotation
BETTER_AUTH_SECRET=YOUR_BETTER_AUTH_SECRET_KEY_MIN_32_CHARS
BETTER_AUTH_SECRETS=2:new-secret-base64,1:old-secret-base64

# Social Providers
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Cloudflare R2 / S3 Object Storage
S3_BUCKET=ita-media-bucket
S3_ACCESS_KEY_ID=your-r2-access-key-id
S3_SECRET_ACCESS_KEY=your-r2-secret-access-key
S3_REGION=auto
S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com

```