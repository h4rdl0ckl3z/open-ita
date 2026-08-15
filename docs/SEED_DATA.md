# 📄 SEED_DATA.md: Enterprise Data Seeding & Mock Engine Specifications

**Project:** Enterprise Web Portal & ITA Management System

**Specification Standard:** Enterprise Production Specification

**Version:** 3.0.0 (2026 Release Specification)

**Supported Engines:** Payload CMS v3 | Better Auth Engine (UUID v4) | Next.js 15 (App Router) | Multi-Language (TH/EN)

---

## 📖 สารบัญ (Table of Contents)

1. [ภาพรวมของ Seed Data Engine (System Overview)](https://www.google.com/search?q=%231-%E0%B8%A0%E0%B8%B2%E0%B8%9E%E0%B8%A3%E0%B8%A7%E0%B8%A1%E0%B8%82%E0%B8%AD%E0%B8%87-seed-data-engine-system-overview)
2. [สถาปัตยกรรมไดเรกทอรี Seed & Mock Datasets (Architecture)](https://www.google.com/search?q=%232-%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%9B%E0%B8%B1%E0%B8%95%E0%B8%A2%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B9%84%E0%B8%94%E0%B9%80%E0%B8%A3%E0%B8%81%E0%B8%97%E0%B8%AD%E0%B8%A3%E0%B8%B5-seed--mock-datasets-architecture)
3. [ตารางรายการข้อมูลเริ่มต้นแบบสมบูรณ์ (Complete Initial Seed Datasets)](https://www.google.com/search?q=%233-%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B9%80%E0%B8%A3%E0%B8%B4%E0%B9%88%E0%B8%A1%E0%B8%95%E0%B9%89%E0%B8%99%E0%B9%81%E0%B8%9A%E0%B8%9A%E0%B8%AA%E0%B8%A1%E0%B8%9A%E0%B8%B9%E0%B8%A3%E0%B8%93%E0%B9%8C-complete-initial-seed-datasets)
* [3.1 ข้อมูลผู้ใช้งานระบบเริ่มต้น (Users & Auth Seed)](https://www.google.com/search?q=%2331-%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B9%80%E0%B8%A3%E0%B8%B4%E0%B9%88%E0%B8%A1%E0%B8%95%E0%B9%89%E0%B8%99-users--auth-seed)
* [3.2 รายการตัวชี้วัด ITA ครบทั้ง 41 ข้อ OIT (Full o1 - o41 Specification)](https://www.google.com/search?q=%2332-%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%8A%E0%B8%B5%E0%B9%89%E0%B8%A7%E0%B8%B1%E0%B8%94-ita-%E0%B8%84%E0%B8%A3%E0%B8%9A%E0%B8%97%E0%B8%B1%E0%B9%89%E0%B8%87-41-%E0%B8%82%E0%B9%89%E0%B8%AD-oit-full-o1---o41-specification)
* [3.3 ข้อมูลหน้าเพจหลักองค์กร (Core Pages Seed)](https://www.google.com/search?q=%2333-%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%AB%E0%B8%99%E0%B9%89%E0%B8%B2%E0%B9%80%E0%B8%9E%E0%B8%88%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%81%E0%B8%AD%E0%B8%87%E0%B8%84%E0%B9%8C%E0%B8%81%E0%B8%A3-core-pages-seed)
* [3.4 ข้อมูลตั้งค่าเว็บไซต์ และ เมนูนำทาง (Site Settings & Navigation Seed)](https://www.google.com/search?q=%2334-%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%95%E0%B8%B1%E0%B9%89%E0%B8%87%E0%B8%84%E0%B9%88%E0%B8%B2%E0%B9%80%E0%B8%A7%E0%B9%87%E0%B8%9A%E0%B9%84%E0%B8%8B%E0%B8%95%E0%B9%8C-%E0%B9%81%E0%B8%A5%E0%B8%B0-%E0%B9%80%E0%B8%A1%E0%B8%99%E0%B8%B9%E0%B8%99%E0%B8%B3%E0%B8%97%E0%B8%B2%E0%B8%87-site-settings--navigation-seed)


4. [โค้ดสคริปต์ CLI Seed Engine ฉบับสมบูรณ์ (`src/scripts/seed.ts`)](https://www.google.com/search?q=%234-%E0%B9%82%E0%B8%84%E0%B9%89%E0%B8%94%E0%B8%AA%E0%B8%84%E0%B8%A3%E0%B8%B4%E0%B8%9B%E0%B8%95%E0%B9%8C-cli-seed-engine-%E0%B8%89%E0%B8%9A%E0%B8%B1%E0%B8%9A%E0%B8%AA%E0%B8%A1%E0%B8%9A%E0%B8%B9%E0%B8%A3%E0%B8%93%E0%B9%8C-srcscriptsseedts)
5. [การบูรณาการกับ Demo Mode Switch (`DEMO_MODE=true`)](https://www.google.com/search?q=%235-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9A%E0%B8%B9%E0%B8%A3%E0%B8%93%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%81%E0%B8%B1%E0%B8%9A-demo-mode-switch-demo_modetrue)
6. [คำสั่งและการใช้งาน (CLI Usage Commands)](https://www.google.com/search?q=%236-%E0%B8%84%E0%B8%B3%E0%B8%AA%E0%B8%B1%E0%B9%88%E0%B8%87%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99-cli-usage-commands)

---

## 1. ภาพรวมของ Seed Data Engine (System Overview)

**Seed Data Engine** ทำหน้าที่เตรียมความพร้อมของระบบ (System Bootstrap Engine) ในการสร้างข้อมูลเริ่มต้นแบบอัตโนมัติลงในฐานข้อมูลจริง (Database Seeding) หรือจัดเตรียมชุดข้อมูลจำลองสำหรับ **Demo Mode**

### คุณสมบัติหลักของ Seed Data Engine:

* **Complete ITA OIT 41 Items:** ลงข้อมูลดัชนีการประเมิน ITA ครบทั้ง 41 ตัวชี้วัด (o1 ถึง o41) พร้อมคำอธิบาย 2 ภาษา (TH/EN)
* **Parallel Multi-Language Support:** ลงข้อมูลภาษาไทย (`th`) และภาษาอังกฤษ (`en`) แบบควบคู่กันสำหรับทุก Collection/Global ตามมาตรฐาน `locales: ['th', 'en']`
* **Idempotent Execution:** สคริปต์ตรวจเช็กข้อมูลเดิมก่อนสร้างเสมอเพื่อป้องกันข้อมูลซ้ำซ้อน (Duplicate Entry Protection)

---

## 2. สถาปัตยกรรมไดเรกทอรี Seed & Mock Datasets (Architecture)

```text
src/
├── mock/                       # Static Mock Datasets (ใช้สำหรับ DEMO_MODE=true)
│   ├── ita-measures.json       # Mock ข้อมูล ITA ครบ 41 ตัวชี้วัด (TH/EN)
│   ├── pages.json              # Mock หน้าเพจหลัก (Home, About, ITA, Contact)
│   └── site-settings.json      # Mock ค่าตั้งค่าเว็บไซต์ และ เมนูหลัก
└── scripts/
    └── seed.ts                 # CLI Script หลักสำหรับเขียนข้อมูลลงฐานข้อมูลจริง

```

---

## 3. ตารางรายการข้อมูลเริ่มต้นแบบสมบูรณ์ (Complete Initial Seed Datasets)

### 3.1 ข้อมูลผู้ใช้งานระบบเริ่มต้น (Users & Auth Seed)

| Email | Role | Default Password | Description |
| --- | --- | --- | --- |
| `admin@example.com` | `admin` | `AdminPassword123!` | บัญชีผู้ดูแลระบบสูงสุด (Super Administrator) |
| `officer@example.com` | `editor` | `OfficerPassword123!` | บัญชีเจ้าหน้าที่ผู้ดูแลเนื้อหาและ ITA Module |

---

### 3.2 รายการตัวชี้วัด ITA ครบทั้ง 41 ข้อ OIT (Full o1 - o41 Specification)

#### **กลุ่มที่ 1: ข้อมูลพื้นฐาน (o1 - o9)**

| Item Code | Group | Title (Thai) | Title (English) |
| --- | --- | --- | --- |
| **`o1`** | `group1` | โครงสร้างและการจัดองค์กร | Organization Structure and Setup |
| **`o2`** | `group1` | ข้อมูลผู้บริหารองค์กร | Executive Officers Information |
| **`o3`** | `group1` | อำนาจหน้าที่ตามกฎหมาย | Legal Powers and Duties |
| **`o4`** | `group1` | แผนยุทธศาสตร์หรือแผนพัฒนาองค์กร | Strategic Development Plan |
| **`o5`** | `group1` | ข้อมูลการติดต่อองค์กร | Organization Contact Information |
| **`o6`** | `group1` | กฎหมายที่เกี่ยวข้องกับการดำเนินงาน | Relevant Laws and Regulations |
| **`o7`** | `group1` | ข่าวประชาสัมพันธ์ | Public Relations and News |
| **`o8`** | `group1` | Q&A การถาม-ตอบข้อซักถาม | Questions and Answers System |
| **`o9`** | `group1` | ช่องทางรับฟังความคิดเห็น | Public Feedback and Engagement Channels |

#### **กลุ่มที่ 2: การบริหารงานและงบประมาณ (o10 - o17)**

| Item Code | Group | Title (Thai) | Title (English) |
| --- | --- | --- | --- |
| **`o10`** | `group2` | แผนการดำเนินงานและงบประมาณประจำปี | Annual Operational Plan and Budget |
| **`o11`** | `group2` | รายงานการติดตามการดำเนินงานประจำปี รอบ 6 เดือน | 6-Month Operations Tracking Report |
| **`o12`** | `group2` | รายงานผลการดำเนินงานประจำปี | Annual Operations Performance Report |
| **`o13`** | `group2` | คู่มือหรือมาตรฐานการปฏิบัติงาน | Standard Operating Procedures (SOP) |
| **`o14`** | `group2` | คู่มือหรือมาตรฐานการให้บริการ | Public Service Standards Manual |
| **`o15`** | `group2` | ข้อมูลเชิงสถิติการให้บริการ | Service Usage Statistical Data |
| **`o16`** | `group2` | รายงานผลการสำรวจความพึงพอใจการให้บริการ | Service Satisfaction Survey Report |
| **`o17`** | `group2` | แผนการจัดซื้อจัดจ้างหรือการจัดหาพัสดุ | Annual Procurement Plan |

#### **กลุ่มที่ 3: การบริหารและพัฒนาทรัพยากรบุคคล (o18 - o24)**

| Item Code | Group | Title (Thai) | Title (English) |
| --- | --- | --- | --- |
| **`o18`** | `group3` | นโยบายการบริหารและพัฒนาทรัพยากรบุคคล | HR Management and Development Policy |
| **`o19`** | `group3` | การดำเนินการตามนโยบายบริหารทรัพยากรบุคคล | HR Policy Implementation Report |
| **`o20`** | `group3` | หลักเกณฑ์การบริหารและพัฒนาทรัพยากรบุคคล | HR Development Criteria & Guidelines |
| **`o21`** | `group3` | รายงานผลการบริหารและพัฒนาทรัพยากรบุคคลประจำปี | Annual HR Performance Report |
| **`o22`** | `group3` | แนวทางการจัดการเรื่องร้องเรียนการทุจริต | Anti-Corruption Complaint Handling Guidelines |
| **`o23`** | `group3` | ช่องทางแจ้งเรื่องร้องเรียนการทุจริตและประผิดมิชอบ | Corruption Complaint Channels |
| **`o24`** | `group3` | ข้อมูลเชิงสถิติเรื่องร้องเรียนการทุจริตประจำปี | Annual Corruption Complaint Statistics |

#### **กลุ่มที่ 4: การจัดการเรื่องร้องเรียนและความโปร่งใส (o25 - o33)**

| Item Code | Group | Title (Thai) | Title (English) |
| --- | --- | --- | --- |
| **`o25`** | `group4` | ช่องทางการรับฟังความคิดเห็นและร้องเรียน | Feedback and Grievance Redress Channels |
| **`o26`** | `group4` | การเปิดโอกาสให้ผู้มีส่วนได้ส่วนเสียมีส่วนร่วม | Stakeholder Engagement Opportunities |
| **`o27`** | `group4` | นโยบายการบริหารความเสี่ยงการทุจริต | Fraud and Corruption Risk Policy |
| **`o28`** | `group4` | การประเมินความเสี่ยงการทุจริตประจำปี | Annual Corruption Risk Assessment |
| **`o29`** | `group4` | การดำเนินการเพื่อจัดการความเสี่ยงการทุจริต | Anti-Corruption Risk Mitigation Plan |
| **`o30`** | `group4` | มาตรการขับเคลื่อนจริยธรรมและคุณธรรม | Ethics and Integrity Enhancement Measures |
| **`o31`** | `group4` | การประเมินจริยธรรมการปฏิบัติงานประจำปี | Annual Operational Ethics Evaluation |
| **`o32`** | `group4` | มาตรการส่งเสริมความโปร่งใสในการจัดซื้อจัดจ้าง | Procurement Transparency Promotion Measures |
| **`o33`** | `group4` | การเปิดเผยข้อมูลการจัดซื้อจัดจ้างและการสัญญา | Procurement Data and Contract Disclosure |

#### **กลุ่มที่ 5: การป้องกันการทุจริตและประมวลจริยธรรม (o34 - o41)**

| Item Code | Group | Title (Thai) | Title (English) |
| --- | --- | --- | --- |
| **`o34`** | `group5` | ประกาศนโยบายไม่รับของขวัญ (No Gift Policy) | Official Announcement of No Gift Policy |
| **`o35`** | `group5` | การปลูกฝังวัฒนธรรม No Gift Policy | Cultivating No Gift Policy Corporate Culture |
| **`o36`** | `group5` | รายงานการรับของขวัญและของกำนัลประจำปี | Annual Gift Acceptance Summary Report |
| **`o37`** | `group5` | การประเมินความเสี่ยงการรับติดบน | Bribery Risk Assessment & Prevention |
| **`o38`** | `group5` | แผนป้องกันและปราบปรามการทุจริตประจำปี | Annual Anti-Corruption Action Plan |
| **`o39`** | `group5` | รายงานการติดตามผลการป้องกันการทุจริต รอบ 6 เดือน | 6-Month Anti-Corruption Action Tracking Report |
| **`o40`** | `group5` | รายงานผลการป้องกันการทุจริตประจำปี | Annual Anti-Corruption Action Final Report |
| **`o41`** | `group5` | มาตรการส่งเสริมความโปร่งใสภายในองค์กร | Internal Transparency Promotion Measures |

---

### 3.3 ข้อมูลหน้าเพจหลักองค์กร (Core Pages Seed)

| Slug | Title (Thai) | Title (English) | Layout Components |
| --- | --- | --- | --- |
| **`home`** | หน้าแรก | Home | Hero Banner, Quick Access Buttons, ITA Highlight Dashboard |
| **`about`** | เกี่ยวกับองค์กร | About Us | Vision & Mission Section, Organization Chart, Executives Grid |
| **`ita`** | ศูนย์ข้อมูล ITA (OIT) | ITA Portal | ITA 41 Items Search & Filter Table, Document Download Engine |
| **`contact`** | ติดต่อเรา | Contact Us | Location Map, Address Information, Direct Feedback Form |

---

### 3.4 ข้อมูลตั้งค่าเว็บไซต์ และ เมนูนำทาง (Site Settings & Navigation Seed)

```json
{
  "siteName": {
    "th": "ระบบบริหารจัดการเว็บไซต์องค์กรและศูนย์ข้อมูล ITA",
    "en": "Enterprise Web Portal & ITA Assessment Center"
  },
  "mainMenu": [
    {
      "label": { "th": "หน้าแรก", "en": "Home" },
      "url": "/"
    },
    {
      "label": { "th": "เกี่ยวกับองค์กร", "en": "About Us" },
      "url": "/about"
    },
    {
      "label": { "th": "ศูนย์ข้อมูล ITA", "en": "ITA Portal" },
      "url": "/ita"
    },
    {
      "label": { "th": "ติดต่อเรา", "en": "Contact Us" },
      "url": "/contact"
    }
  ]
}

```

---

## 4. โค้ดสคริปต์ CLI Seed Engine ฉบับสมบูรณ์ (`src/scripts/seed.ts`)

```typescript
import { getPayload } from 'payload'
import config from '../../payload.config'

async function runSeed() {
  console.log('🌱 Starting Full System Seed Data Engine...')
  const payload = await getPayload({ config })

  // -------------------------------------------------------------
  // 1. Seed Accounts (Super Admin & Editor)
  // -------------------------------------------------------------
  const usersToSeed = [
    { email: 'admin@example.com', role: 'admin', pass: 'AdminPassword123!' },
    { email: 'officer@example.com', role: 'editor', pass: 'OfficerPassword123!' },
  ]

  console.log('👤 [1/4] Seeding Users and Role Accounts...')
  for (const user of usersToSeed) {
    const existing = await payload.find({
      collection: 'users' as any,
      where: { email: { equals: user.email } },
    })

    if (existing.docs.length === 0) {
      await payload.create({
        collection: 'users' as any,
        data: {
          email: user.email,
          password: user.pass,
          role: user.role,
        },
      })
      console.log(`   └─ Created account: ${user.email} (${user.role})`)
    }
  }

  // -------------------------------------------------------------
  // 2. Seed Complete ITA 41 Items (OIT o1 - o41)
  // -------------------------------------------------------------
  console.log('📋 [2/4] Seeding Complete ITA 41 Items (OIT)...')
  const itaAll41Items = [
    { code: 'o1', group: 'group1', th: 'โครงสร้างและการจัดองค์กร', en: 'Organization Structure and Setup' },
    { code: 'o2', group: 'group1', th: 'ข้อมูลผู้บริหารองค์กร', en: 'Executive Officers Information' },
    { code: 'o3', group: 'group1', th: 'อำนาจหน้าที่ตามกฎหมาย', en: 'Legal Powers and Duties' },
    { code: 'o4', group: 'group1', th: 'แผนยุทธศาสตร์หรือแผนพัฒนาองค์กร', en: 'Strategic Development Plan' },
    { code: 'o5', group: 'group1', th: 'ข้อมูลการติดต่อองค์กร', en: 'Organization Contact Information' },
    { code: 'o6', group: 'group1', th: 'กฎหมายที่เกี่ยวข้องกับการดำเนินงาน', en: 'Relevant Laws and Regulations' },
    { code: 'o7', group: 'group1', th: 'ข่าวประชาสัมพันธ์', en: 'Public Relations and News' },
    { code: 'o8', group: 'group1', th: 'Q&A การถาม-ตอบข้อซักถาม', en: 'Questions and Answers System' },
    { code: 'o9', group: 'group1', th: 'ช่องทางรับฟังความคิดเห็น', en: 'Public Feedback and Engagement Channels' },
    { code: 'o10', group: 'group2', th: 'แผนการดำเนินงานและงบประมาณประจำปี', en: 'Annual Operational Plan and Budget' },
    { code: 'o11', group: 'group2', th: 'รายงานการติดตามการดำเนินงานประจำปี รอบ 6 เดือน', en: '6-Month Operations Tracking Report' },
    { code: 'o12', group: 'group2', th: 'รายงานผลการดำเนินงานประจำปี', en: 'Annual Operations Performance Report' },
    { code: 'o13', group: 'group2', th: 'คู่มือหรือมาตรฐานการปฏิบัติงาน', en: 'Standard Operating Procedures (SOP)' },
    { code: 'o14', group: 'group2', th: 'คู่มือหรือมาตรฐานการให้บริการ', en: 'Public Service Standards Manual' },
    { code: 'o15', group: 'group2', th: 'ข้อมูลเชิงสถิติการให้บริการ', en: 'Service Usage Statistical Data' },
    { code: 'o16', group: 'group2', th: 'รายงานผลการสำรวจความพึงพอใจการให้บริการ', en: 'Service Satisfaction Survey Report' },
    { code: 'o17', group: 'group2', th: 'แผนการจัดซื้อจัดจ้างหรือการจัดหาพัสดุ', en: 'Annual Procurement Plan' },
    { code: 'o18', group: 'group3', th: 'นโยบายการบริหารและพัฒนาทรัพยากรบุคคล', en: 'HR Management and Development Policy' },
    { code: 'o19', group: 'group3', th: 'การดำเนินการตามนโยบายบริหารทรัพยากรบุคคล', en: 'HR Policy Implementation Report' },
    { code: 'o20', group: 'group3', th: 'หลักเกณฑ์การบริหารและพัฒนาทรัพยากรบุคคล', en: 'HR Development Criteria & Guidelines' },
    { code: 'o21', group: 'group3', th: 'รายงานผลการบริหารและพัฒนาทรัพยากรบุคคลประจำปี', en: 'Annual HR Performance Report' },
    { code: 'o22', group: 'group3', th: 'แนวทางการจัดการเรื่องร้องเรียนการทุจริต', en: 'Anti-Corruption Complaint Handling Guidelines' },
    { code: 'o23', group: 'group3', th: 'ช่องทางแจ้งเรื่องร้องเรียนการทุจริตและประผิดมิชอบ', en: 'Corruption Complaint Channels' },
    { code: 'o24', group: 'group3', th: 'ข้อมูลเชิงสถิติเรื่องร้องเรียนการทุจริตประจำปี', en: 'Annual Corruption Complaint Statistics' },
    { code: 'o25', group: 'group4', th: 'ช่องทางการรับฟังความคิดเห็นและร้องเรียน', en: 'Feedback and Grievance Redress Channels' },
    { code: 'o26', group: 'group4', th: 'การเปิดโอกาสให้ผู้มีส่วนได้ส่วนเสียมีส่วนร่วม', en: 'Stakeholder Engagement Opportunities' },
    { code: 'o27', group: 'group4', th: 'นโยบายการบริหารความเสี่ยงการทุจริต', en: 'Fraud and Corruption Risk Policy' },
    { code: 'o28', group: 'group4', th: 'การประเมินความเสี่ยงการทุจริตประจำปี', en: 'Annual Corruption Risk Assessment' },
    { code: 'o29', group: 'group4', th: 'การดำเนินการเพื่อจัดการความเสี่ยงการทุจริต', en: 'Anti-Corruption Risk Mitigation Plan' },
    { code: 'o30', group: 'group4', th: 'มาตรการขับเคลื่อนจริยธรรมและคุณธรรม', en: 'Ethics and Integrity Enhancement Measures' },
    { code: 'o31', group: 'group4', th: 'การประเมินจริยธรรมการปฏิบัติงานประจำปี', en: 'Annual Operational Ethics Evaluation' },
    { code: 'o32', group: 'group4', th: 'มาตรการส่งเสริมความโปร่งใสในการจัดซื้อจัดจ้าง', en: 'Procurement Transparency Promotion Measures' },
    { code: 'o33', group: 'group4', th: 'การเปิดเผยข้อมูลการจัดซื้อจัดจ้างและการสัญญา', en: 'Procurement Data and Contract Disclosure' },
    { code: 'o34', group: 'group5', th: 'ประกาศนโยบายไม่รับของขวัญ (No Gift Policy)', en: 'Official Announcement of No Gift Policy' },
    { code: 'o35', group: 'group5', th: 'การปลูกฝังวัฒนธรรม No Gift Policy', en: 'Cultivating No Gift Policy Corporate Culture' },
    { code: 'o36', group: 'group5', th: 'รายงานการรับของขวัญและของกำนัลประจำปี', en: 'Annual Gift Acceptance Summary Report' },
    { code: 'o37', group: 'group5', th: 'การประเมินความเสี่ยงการรับติดบน', en: 'Bribery Risk Assessment & Prevention' },
    { code: 'o38', group: 'group5', th: 'แผนป้องกันและปราบปรามการทุจริตประจำปี', en: 'Annual Anti-Corruption Action Plan' },
    { code: 'o39', group: 'group5', th: 'รายงานการติดตามผลการป้องกันการทุจริต รอบ 6 เดือน', en: '6-Month Anti-Corruption Action Tracking Report' },
    { code: 'o40', group: 'group5', th: 'รายงานผลการป้องกันการทุจริตประจำปี', en: 'Annual Anti-Corruption Action Final Report' },
    { code: 'o41', group: 'group5', th: 'มาตรการส่งเสริมความโปร่งใสภายในองค์กร', en: 'Internal Transparency Promotion Measures' },
  ]

  for (const item of itaAll41Items) {
    const existing = await payload.find({
      collection: 'ita-measures',
      where: { itemCode: { equals: item.code } },
    })

    if (existing.docs.length === 0) {
      // Create Thai Entry
      const created = await payload.create({
        collection: 'ita-measures',
        locale: 'th',
        data: {
          itemCode: item.code,
          categoryGroup: item.group,
          title: item.th,
        },
      })

      // Update English Entry
      await payload.update({
        collection: 'ita-measures',
        id: created.id,
        locale: 'en',
        data: {
          title: item.en,
        },
      })
      console.log(`   └─ Seeded [${item.code.toUpperCase()}] ${item.th}`)
    }
  }

  // -------------------------------------------------------------
  // 3. Seed Site Settings & Navigation Globals
  // -------------------------------------------------------------
  console.log('⚙️  [3/4] Seeding Site Settings Global Configuration...')
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'th',
    data: {
      siteName: 'ระบบบริหารจัดการเว็บไซต์องค์กรและศูนย์ข้อมูล ITA',
    },
  })
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'en',
    data: {
      siteName: 'Enterprise Web Portal & ITA Assessment Center',
    },
  })

  // -------------------------------------------------------------
  // 4. Seed Core Pages
  // -------------------------------------------------------------
  console.log('📄 [4/4] Seeding Core Pages (Home, About, ITA, Contact)...')
  const pages = [
    { slug: 'home', th: 'หน้าแรก', en: 'Home' },
    { slug: 'about', th: 'เกี่ยวกับองค์กร', en: 'About Us' },
    { slug: 'ita', th: 'การเปิดเผยข้อมูลสาธารณะ (ITA)', en: 'ITA Portal' },
    { slug: 'contact', th: 'ติดต่อเรา', en: 'Contact Us' },
  ]

  for (const page of pages) {
    const existingPage = await payload.find({
      collection: 'pages',
      where: { slug: { equals: page.slug } },
    })

    if (existingPage.docs.length === 0) {
      const createdPage = await payload.create({
        collection: 'pages',
        locale: 'th',
        data: {
          title: page.th,
          slug: page.slug,
          layout: [],
        },
      })

      await payload.update({
        collection: 'pages',
        id: createdPage.id,
        locale: 'en',
        data: {
          title: page.en,
          slug: page.slug,
        },
      })
      console.log(`   └─ Seeded Page [/${page.slug}]`)
    }
  }

  console.log('✨ Seed Engine Execution Completed Successfully!')
  process.exit(0)
}

runSeed().catch((error) => {
  console.error('❌ Seed Engine Execution Error:', error)
  process.exit(1)
})

```

---

## 5. การบูรณาการกับ Demo Mode Switch (`DEMO_MODE=true`)

เมื่อสลับการตั้งค่าใน `.env` เป็น `DEMO_MODE=true` ระบบ Frontend จะสลับไปอ่าน Static JSON Dataset ใน `src/mock/ita-measures.json` โดยอัตโนมัติ:

```typescript
// src/lib/get-ita-measures.ts
import mockITAMeasures from '@/mock/ita-measures.json'

export async function getITAMeasures(locale: 'th' | 'en' = 'th') {
  if (process.env.DEMO_MODE === 'true') {
    return mockITAMeasures.map((item) => ({
      ...item,
      title: item.title[locale] || item.title.th,
    }))
  }

  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'ita-measures',
    locale,
    limit: 100,
  })
  return res.docs
}

```

---

## 6. คำสั่งและการใช้งาน (CLI Usage Commands)

### 1. สั่งรัน Seed Data ลงในฐานข้อมูลจริง (Production / Local DB)

```bash
npm run seed

```

### 2. สั่งล้างฐานข้อมูลแล้ว Seed ใหม่ทั้งหมด (Reset & Re-seed)

```bash
# สำหรับ SQLite
rm -f payload.db && npm run seed

# สำหรับ PostgreSQL / MySQL / MongoDB
npm run seed -- --reset

```