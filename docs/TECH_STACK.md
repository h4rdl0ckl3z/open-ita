# 📄 SEED_DATA.md: Data Seeding Strategy & Mock Engine Specifications

**Project:** Enterprise Web Portal & ITA Management System

**Specification Standard:** Enterprise Production Specification

**Version:** 3.0.0 (2026 Release Specification)

**Supported Engines:** Payload CMS v3 | Better Auth Engine | Next.js 15 (App Router) | Multi-Language (TH/EN)

---

## 📖 สารบัญ (Table of Contents)

1. [ภาพรวมของ Seed Data Engine (Overview)](https://www.google.com/search?q=%231-%E0%B8%A0%E0%B8%B2%E0%B8%9E%E0%B8%A3%E0%B8%A7%E0%B8%A1%E0%B8%82%E0%B8%AD%E0%B8%87-seed-data-engine-overview)
2. [สถาปัตยกรรม Seed Data & Mock Dataset (Architecture)](https://www.google.com/search?q=%232-%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%9B%E0%B8%B1%E0%B8%95%E0%B8%A2%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1-seed-data--mock-dataset-architecture)
3. [ชุดข้อมูลเริ่มต้นมาตรฐาน (Standard Initial Datasets)](https://www.google.com/search?q=%233-%E0%B8%8A%E0%B8%B8%E0%B8%94%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B9%80%E0%B8%A3%E0%B8%B4%E0%B9%88%E0%B8%A1%E0%B8%95%E0%B9%89%E0%B8%99%E0%B8%A1%E0%B8%B2%E0%B8%95%E0%B8%A3%E0%B8%90%E0%B8%B2%E0%B8%99-standard-initial-datasets)
* [3.1 ข้อมูลผู้ใช้งานระบบเริ่มต้น (Users & Auth Seed)](https://www.google.com/search?q=%2331-%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B9%80%E0%B8%A3%E0%B8%B4%E0%B9%88%E0%B8%A1%E0%B8%95%E0%B9%89%E0%B8%99-users--auth-seed)
* [3.2 ข้อมูลตัวชี้วัด ITA 41 ข้อ OIT (ITA Measures Seed)](https://www.google.com/search?q=%2332-%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%8A%E0%B8%B5%E0%B9%89%E0%B8%A7%E0%B8%B1%E0%B8%94-ita-41-%E0%B8%82%E0%B9%89%E0%B8%AD-oit-ita-measures-seed)
* [3.3 ข้อมูลหน้าเพจหลักองค์กร (Core Pages Seed)](https://www.google.com/search?q=%2333-%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%AB%E0%B8%99%E0%B9%89%E0%B8%B2%E0%B9%80%E0%B8%9E%E0%B8%88%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%81%E0%B8%AD%E0%B8%87%E0%B8%84%E0%B9%8C%E0%B8%81%E0%B8%A3-core-pages-seed)
* [3.4 ข้อมูลตั้งค่าเว็บไซต์ (Site Settings & Navigation Seed)](https://www.google.com/search?q=%2334-%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%95%E0%B8%B1%E0%B9%89%E0%B8%87%E0%B8%84%E0%B9%88%E0%B8%B2%E0%B9%80%E0%B8%A7%E0%B9%87%E0%B8%9A%E0%B9%84%E0%B8%8B%E0%B8%95%E0%B9%8C-site-settings--navigation-seed)


4. [โครงสร้างโค้ด CLI Seed Script (`src/scripts/seed.ts`)](https://www.google.com/search?q=%234-%E0%B9%82%E0%B8%84%E0%B8%A3%E0%B8%87%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87%E0%B9%82%E0%B8%84%E0%B9%89%E0%B8%94-cli-seed-script-srcscriptsseedts)
5. [การบูรณาการกับ Demo Mode Switch (`DEMO_MODE=true`)](https://www.google.com/search?q=%235-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9A%E0%B8%B9%E0%B8%A3%E0%B8%93%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%81%E0%B8%B1%E0%B8%9A-demo-mode-switch-demo_modetrue)
6. [คำสั่งและการใช้งาน (CLI Usage Commands)](https://www.google.com/search?q=%236-%E0%B8%84%E0%B8%B3%E0%B8%AA%E0%B8%B1%E0%B9%88%E0%B8%87%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99-cli-usage-commands)

---

## 1. ภาพรวมของ Seed Data Engine (Overview)

**Seed Data Engine** เป็นส่วนประกอบสำคัญในการเตรียมความพร้อมของระบบ (System Bootstrap Engine) ทำหน้าที่สร้างและจัดสรรข้อมูลเริ่มต้นที่จำเป็นลงในฐานข้อมูลจริง (Database Seeding) หรือจัดเตรียมชุดข้อมูลจำลองสำหรับ **Demo Mode**

### วัตถุประสงค์หลัก:

* **Zero-Config Setup:** ช่วยให้ผู้ดูแลระบบ (Admin) หรือนักพัฒนาสามารถเริ่มต้นระบบใหม่ได้อย่างสมบูรณ์ โดยไม่ต้องป้อนข้อมูลพื้นฐานด้วยตนเอง
* **ITA Compliance:** จัดเตรียมโครงสร้างดัชนีการประเมิน ITA ทั้ง 41 ตัวชี้วัด (OIT o1 - o41) พร้อมคำอธิบาย 2 ภาษา (TH/EN) ทันทีหลังติดตั้ง
* **Multi-Language Parity:** สร้างข้อมูลภาษาไทย (`th`) และภาษาอังกฤษ (`en`) แบบควบคู่กัน (Parallel Localization) ตามมาตรฐาน `locales: ['th', 'en']`

---

## 2. สถาปัตยกรรม Seed Data & Mock Dataset (Architecture)

```text
src/
├── mock/                       # Static Mock Datasets (ใช้สำหรับ DEMO_MODE=true)
│   ├── ita-measures.json       # Mock ข้อมูล ITA 41 ตัวชี้วัด (TH/EN)
│   ├── pages.json              # Mock หน้าเพจหลัก (หน้าแรก, เกี่ยวกับเรา, ติดต่อเรา)
│   └── site-settings.json      # Mock ค่าตั้งค่าเว็บไซต์
└── scripts/
    └── seed.ts                 # CLI Script สำหรับเขียนข้อมูลลงฐานข้อมูลจริง

```

---

## 3. ชุดข้อมูลเริ่มต้นมาตรฐาน (Standard Initial Datasets)

### 3.1 ข้อมูลผู้ใช้งานระบบเริ่มต้น (Users & Auth Seed)

| Email | Role | Default Password | Description |
| --- | --- | --- | --- |
| `admin@example.com` | `admin` | `AdminPassword123!` | บัญชีผู้ดูแลระบบสูงสุด (Super Administrator) |
| `officer@example.com` | `editor` | `OfficerPassword123!` | บัญชีเจ้าหน้าที่ผู้ดูแลเนื้อหาและ ITA Module |

---

### 3.2 ข้อมูลตัวชี้วัด ITA 41 ข้อ OIT (ITA Measures Seed)

ระบบจะทำการ Seed โครงสร้างดัชนี OIT ครบทั้ง 5 กลุ่ม 41 ตัวชี้วัด ดังนี้:

#### ตัวอย่างโครงสร้างข้อมูลตัวชี้วัด OIT (o1 - o41):

| Item Code | Category Group | Title (Thai) | Title (English) |
| --- | --- | --- | --- |
| **`o1`** | `group1` | โครงสร้างและการจัดองค์กร | Organization Structure and Setup |
| **`o2`** | `group1` | ข้อมูลผู้บริหารองค์กร | Executive Officers Information |
| **`o3`** | `group1` | อำนาจหน้าที่ตามกฎหมาย | Legal Powers and Duties |
| **`o10`** | `group2` | แผนการดำเนินงานและงบประมาณประจำปี | Annual Operational & Budget Plan |
| **`o18`** | `group3` | นโยบายการบริหารทรัพยากรบุคคล | Human Resource Management Policy |
| **`o25`** | `group4` | ช่องทางการรับฟังความคิดเห็นและร้องเรียน | Opinion Feedback and Complaint Channels |
| **`o34`** | `group5` | นโยบายไม่รับของขวัญ (No Gift Policy) | No Gift Policy Implementation |
| **`o41`** | `group5` | มาตรการส่งเสริมความโปร่งใสภายในองค์กร | Internal Transparency Promotion Measures |

---

### 3.3 ข้อมูลหน้าเพจหลักองค์กร (Core Pages Seed)

1. **หน้าแรก (Home Page - `/`)**:
* Hero Banner Section (ข้อความต้อนรับ + ปุ่ม Call to Action)
* Quick Access Menu (ลิงก์ด่วน ITA, ข่าวสาร, ร้องเรียน)
* ITA Highlight Dashboard Component


2. **เกี่ยวกับเรา (About Us - `/about`)**:
* ประวัติองค์กร วิสัยทัศน์ และพันธกิจ (TH/EN)
* ผังโครงสร้างองค์กร (Organization Chart)


3. **การเปิดเผยข้อมูลสาธารณะ (ITA OIT Portal - `/ita`)**:
* หน้าศูนย์รวมข้อมูล ITA 41 ข้อ พร้อมระบบค้นหาและดาวน์โหลดเอกสาร


4. **ติดต่อเรา (Contact Us - `/contact`)**:
* แผนที่องค์กร เบอร์โทรศัพท์ และแบบฟอร์มส่งข้อความ



---

### 3.4 ข้อมูลตั้งค่าเว็บไซต์ (Site Settings & Navigation Seed)

```json
{
  "siteName": {
    "th": "ระบบบริหารจัดการเว็บไซต์องค์กรและศูนย์ข้อมูล ITA",
    "en": "Enterprise Web Portal & ITA Assessment Center"
  },
  "contactInfo": {
    "addressTh": "123 อาคารศูนย์ราชการ ถนนแจ้งวัฒนะ แขวงทุ่งสองห้อง เขตหลักสี่ กรุงเทพมหานคร 10210",
    "addressEn": "123 Government Center, Chaeng Watthana Rd., Thung Song Hong, Lak Si, Bangkok 10210",
    "phone": "02-123-4567",
    "email": "contact@example.go.th"
  }
}

```

---

## 4. โครงสร้างโค้ด CLI Seed Script (`src/scripts/seed.ts`)

```typescript
import { getPayload } from 'payload'
import config from '../../payload.config'

async function runSeed() {
  console.log('🌱 Starting Enterprise Seed Data Engine...')
  const payload = await getPayload({ config })

  // -------------------------------------------------------------
  // 1. Seed Super Admin User
  // -------------------------------------------------------------
  const adminEmail = 'admin@example.com'
  const existingUsers = await payload.find({
    collection: 'users' as any,
    where: { email: { equals: adminEmail } },
  })

  if (existingUsers.docs.length === 0) {
    console.log('👤 [1/4] Creating default Super Admin account...')
    await payload.create({
      collection: 'users' as any,
      data: {
        email: adminEmail,
        password: 'AdminPassword123!',
        role: 'admin',
      },
    })
  } else {
    console.log('⏭️  [1/4] Super Admin account already exists. Skipping...')
  }

  // -------------------------------------------------------------
  // 2. Seed ITA 41 Measures (OIT o1 - o41)
  // -------------------------------------------------------------
  console.log('📋 [2/4] Seeding ITA 41 Measures (TH/EN)...')
  
  // ตัวอย่างรายการ Seed 41 ข้อ
  const itaItems = [
    { code: 'o1', group: 'group1', th: 'โครงสร้างและการจัดองค์กร', en: 'Organization Structure' },
    { code: 'o2', group: 'group1', th: 'ข้อมูลผู้บริหารองค์กร', en: 'Executive Officers Information' },
    { code: 'o3', group: 'group1', th: 'อำนาจหน้าที่ตามกฎหมาย', en: 'Legal Powers and Duties' },
    { code: 'o4', group: 'group1', th: 'แผนยุทธศาสตร์หรือแผนพัฒนาองค์กร', en: 'Strategic Plan' },
    { code: 'o5', group: 'group1', th: 'ข้อมูลการติดต่อองค์กร', en: 'Contact Information' },
    { code: 'o6', group: 'group1', th: 'กฎหมายที่เกี่ยวข้องกับการดำเนินงาน', en: 'Relevant Regulations' },
    { code: 'o7', group: 'group1', th: 'ข่าวประชาสัมพันธ์', en: 'Public Relations News' },
    { code: 'o8', group: 'group1', th: 'Q&A การถาม-ตอบข้อซักถาม', en: 'Q&A System' },
    { code: 'o9', group: 'group1', th: 'ช่องทางรับฟังความคิดเห็น', en: 'Public Feedback Channels' },
    { code: 'o10', group: 'group2', th: 'แผนการดำเนินงานประจำปี', en: 'Annual Operation Plan' },
    // ... [o11 ถึง o41 ตามมาตรฐาน ITA OIT]
  ]

  for (const item of itaItems) {
    const existing = await payload.find({
      collection: 'ita-measures',
      where: { itemCode: { equals: item.code } },
    })

    if (existing.docs.length === 0) {
      // สร้างข้อมูลภาษาไทย (Default Locale)
      const created = await payload.create({
        collection: 'ita-measures',
        locale: 'th',
        data: {
          itemCode: item.code,
          categoryGroup: item.group,
          title: item.th,
        },
      })

      // อัปเดตข้อมูลภาษาอังกฤษ
      await payload.update({
        collection: 'ita-measures',
        id: created.id,
        locale: 'en',
        data: {
          title: item.en,
        },
      })
      console.log(`   └─ Seeded ITA Measure [${item.code.toUpperCase()}]`)
    }
  }

  // -------------------------------------------------------------
  // 3. Seed Site Settings & Globals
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
  console.error('❌ Seed Engine Error:', error)
  process.exit(1)
})

```

---

## 5. การบูรณาการกับ Demo Mode Switch (`DEMO_MODE=true`)

เมื่อเปลี่ยนค่าในไฟล์ `.env` เป็น `DEMO_MODE=true` ระบบ Frontend App Router จะสลับมาใช้เอนจิน **Mock Service Resolver** เพื่ออ่านข้อมูล static จาก `src/mock/` แทนการเชื่อมต่อฐานข้อมูลจริง:

```typescript
// src/lib/get-ita-measures.ts
import mockITAMeasures from '@/mock/ita-measures.json'

export async function getITAMeasures(locale: 'th' | 'en' = 'th') {
  if (process.env.DEMO_MODE === 'true') {
    // ดึงข้อมูลจาก Mock Dataset ทันทีโดยไม่ต้องเปิด Database
    return mockITAMeasures.map((item) => ({
      ...item,
      title: item.title[locale] || item.title.th,
    }))
  }

  // ดึงข้อมูลจาก Payload CMS Database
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

### 2. สั่งล้างข้อมูลและ Seed ใหม่ทั้งหมด (Reset & Re-seed)

```bash
# สำหรับ SQLite (ลบไฟล์ DB และ Seed ใหม่)
rm -f payload.db && npm run seed

# สำหรับ PostgreSQL / MySQL / MongoDB (ผ่าน Seed Script Drop Mode)
npm run seed -- --reset

```