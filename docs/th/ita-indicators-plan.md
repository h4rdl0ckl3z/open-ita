# เอกสารวางแผน พอร์ทัลตัววัด ITA (O1–O41)

> **สถานะ:** แผนงาน — ยังไม่ได้นำไปปฏิบัติ เอกสารนี้รวบรวมการออกแบบ **พอร์ทัลตัววัด ITA
> (Integrity and Transparency Assessment)** ฉบับเต็ม เพื่อให้หน่วยงานภาครัฐ/สถานศึกษา
> เผยแพร่หลักฐานครบทั้ง **41 ตัววัด (O1–O41)** ตามเกณฑ์ของสำนักงาน ป.ป.ช. และให้ประชาชน
> และกรรมการประเมินเข้าถึงได้ง่าย
> **แหล่งที่มา:** `Note.md` (ข้อกำหนดและสถาปัตยกรรม)
> **เจ้าของ:** (กำหนด) · **อัปเดตล่าสุด:** 2026-08-14

---

## 1. วัตถุประสงค์และขอบเขต

เว็บไซต์ต้องแสดงผล **ตัววัด ITA ทั้ง 41 ข้อ (O1–O41)** ตามเกณฑ์การประเมิน ITA ของ
สำนักงาน ป.ป.ช. ในโครงสร้างสาธารณะที่ตรวจสอบได้ แผนนี้ครอบคลุม:

- **หมวดหมู่การเปิดเผย 8 หมวด** จัดกลุ่มตัววัด 41 ข้อ พร้อมโครงสร้างหน้าเว็บที่ชัดเจน
- **ระบบนำทาง ITA แบบ Responsive** — แถบด้านข้างแบบพับได้พร้อมค้นหาด่วน (O1–O41)
  บนจอใหญ่ และ Drawer จากปุ่มลอยบนมือถือ พร้อมจุดแสดงสถานะความพร้อมรายตัววัด
- **หน้า Detail แบบ Dynamic Route** (`/[lang]/ita/[code]`) แสดงเอกสารเปิดเผยของ
  ตัววัดนั้น ๆ (เช่น `/th/ita/O14`)
- **RBAC ผ่าน Better Auth** ให้เอกสารถูกสร้าง อนุมัติ และเผยแพร่โดยผู้มีสิทธิ์
  ตาม **กอง/ฝ่าย** ของตน
- **Schema PostgreSQL (Drizzle)** พร้อมสถานะ Lifecycle ของเอกสาร ITA,
  **ระบบ Version Control** และ **Audit Trail** ตามมาตรฐานภาครัฐ

> **หมายเหตุ เทียบกับโค้ดปัจจุบัน:** Community Edition ที่วางจำหน่ายจัดกลุ่มตัววัดเป็น
> 4 กลุ่มบน Dashboard (basic / procurement / hr / integrity — ดู `README.md`
> หัวข้อ ITA Compliance) แผนนี้ปรับเป็นการเปิดเผย **8 หมวด** และเพิ่ม Sidebar Hub,
> ขั้นตอนการอนุมัติ และ RBAC หมวดหมู่ด้านล่างคือโครงสร้างเป้าหมาย และต้องเปลี่ยนชื่อตัววัด
> เป็นข้อความตามคู่มือ ป.ป.ช. ปีปัจจุบันก่อนนำไปใช้งานจริง

---

## 2. โครงสร้างตัววัด — 8 หมวดหมู่ (O1–O41)

| # | หมวดหมู่ | รหัสตัววัด | เส้นทางหลัก |
| --- | --- | --- | --- |
| 1 | ข้อมูลพื้นฐานของหน่วยงาน | O1–O9 | `/about/*` |
| 2 | การเปิดโอกาสให้มีส่วนร่วม | O10 | `/participation/*` |
| 3 | การจัดซื้อจัดจ้างและการบริหารพัสดุ | O11–O17 | `/procurement` |
| 4 | การบริหารและพัฒนาทรัพยากรบุคคล | O18–O22 | `/hr` |
| 5 | การบริหารงบประมาณและการเงิน | O23–O24 | `/finance` |
| 6 | การส่งเสริมความโปร่งใสและมาตรการป้องกันการทุจริต | O25–O33 | `/governance/*` |
| 7 | การบริการประชาชนและ e-Services | O34–O38 | `/e-services` |
| 8 | จริยธรรมและผลการประเมิน ITA | O39–O41 | `/ita-reports` |

### 2.1 หมวดที่ 1: ข้อมูลพื้นฐานของหน่วยงาน (`/about`)

- **หน้า โครงสร้างและอำนาจหน้าที่ (`/about/structure`)**
  - `O1` โครงสร้างการจัดองค์กร · `O2` ข้อมูลผู้บริหารหลัก / คณะกรรมการ · `O3` อำนาจหน้าที่ตามกฎหมาย
- **หน้า ยุทธศาสตร์และแผนการดำเนินงาน (`/about/strategy`)**
  - `O4` แผนยุทธศาสตร์ / แผนพัฒนาหน่วยงาน · `O5` แผนการดำเนินงานประจำปี ·
    `O6` รายงานการติดตามผลการดำเนินงานรอบ 6 เดือน · `O7` รายงานผลการดำเนินงานประจำปี
- **หน้า กฎหมายและข้อบังคับ (`/about/laws`)** — `O8` กฎหมาย / ระเบียบ / ข้อบังคับที่เกี่ยวข้อง
- **หน้า Q&A และกระดานถาม-ตอบ (`/about/faq`)** — `O9` Q&A หรือศูนย์ตอบคำถามประชาชน

### 2.2 หมวดที่ 2: การเปิดโอกาสให้มีส่วนร่วม (`/participation`)

- **หน้า การรับฟังความคิดเห็นและการมีส่วนร่วม (`/participation/public-hearings`)**
  - `O10` ช่องทาง/กิจกรรมการเปิดโอกาสให้ประชาชนมีส่วนร่วมในการบริหารงาน

### 2.3 หมวดที่ 3: การจัดซื้อจัดจ้างและการบริหารพัสดุ (`/procurement`)

- **หน้า ศูนย์ข้อมูลจัดซื้อจัดจ้าง (`/procurement`)**
  - `O11` แผนการจัดซื้อจัดจ้างหรือการจัดหาพัสดุประจำปี · `O12` ประกาศการจัดซื้อจัดจ้าง (e-GP) ·
    `O13` สรุปผลการจัดซื้อจัดจ้างประจำเดือน (สขร.1) · `O14` รายงานผลการจัดซื้อจัดจ้างประจำปี ·
    `O15` คู่มือหรือมาตรฐานการจัดซื้อจัดจ้าง · `O16` รายงานการวิเคราะห์ผลการจัดซื้อจัดจ้างประจำปีที่ผ่านมา ·
    `O17` มาตรการตรวจสอบและป้องกันการทุจริตในการจัดซื้อจัดจ้าง

### 2.4 หมวดที่ 4: การบริหารและการพัฒนาทรัพยากรบุคคล (`/hr`)

- **หน้า การบริหารงานบุคคล (`/hr`)**
  - `O18` นโยบายการบริหารทรัพยากรบุคคล · `O19` การดำเนินการตามนโยบายการบริหารทรัพยากรบุคคล ·
    `O20` หลักเกณฑ์การบริหารและพัฒนาทรัพยากรบุคคล (การสรรหา, บรรจุ, เลื่อนตำแหน่ง) ·
    `O21` รายงานผลการบริหารและพัฒนาทรัพยากรบุคคลประจำปี · `O22` ประกาศรับสมัครงาน / ผลการคัดเลือกบุคลากร

### 2.5 หมวดที่ 5: การบริหารงบประมาณและการเงิน (`/finance`)

- **หน้า งบประมาณและการคลัง (`/finance`)**
  - `O23` แผนการใช้จ่ายงบประมาณประจำปี · `O24` รายงานการใช้จ่ายงบประมาณประจำปี / รอบ 6 เดือน

### 2.6 หมวดที่ 6: การส่งเสริมความโปร่งใสและมาตรการป้องกันการทุจริต (`/governance`)

- **หน้า มาตรการส่งเสริมความโปร่งใส (`/governance/transparency`)**
  - `O25` แนวปฏิบัติการจัดการเรื่องร้องเรียนการทุจริตและผิดจริยธรรม · `O26` ช่องทางแจ้งเบาะแส / ร้องเรียนการทุจริต ·
    `O27` ข้อมูลเชิงสถิติเรื่องร้องเรียนการทุจริตประจำปี · `O28` ช่องทางการรับฟังความคิดเห็นเกี่ยวกับมาตรการป้องกันการทุจริต
- **หน้า การบริหารความเสี่ยงและการประเมินความเสี่ยง (`/governance/risk`)**
  - `O29` การประเมินความเสี่ยงการทุจริตและประพฤติมิชอบประจำปี · `O30` การดำเนินการเพื่อจัดการความเสี่ยงการทุจริต
- **หน้า แผนส่งเสริมความโปร่งใสและการป้องกันการทุจริต (`/governance/anti-corruption`)**
  - `O31` แผนปฏิบัติการป้องกันการทุจริต · `O32` รายงานการติดตามผลการดำเนินงานป้องกันการทุจริต รอบ 6 เดือน ·
    `O33` รายงานผลการดำเนินงานป้องกันการทุจริตประจำปี

### 2.7 หมวดที่ 7: การบริการประชาชนและ e-Services (`/e-services`)

- **หน้า บริการออนไลน์และคู่มือประชาชน (`/e-services`)**
  - `O34` คู่มือหรือมาตรฐานการให้บริการประชาชน · `O35` ข้อมูลเชิงสถิติการให้บริการประชาชน ·
    `O36` รายงานผลการสำรวจความพึงพอใจการให้บริการ · `O37` ระบบการให้บริการออนไลน์ (e-Services) ·
    `O38` ระบบรับเรื่องร้องเรียนทั่วไป / ร้องเรียนการบริการ

### 2.8 หมวดที่ 8: จริยธรรมและผลการประเมิน ITA (`/ita-reports`)

- **หน้า คุณธรรม จริยธรรม และผล ITA (`/ita-reports`)**
  - `O39` ประมวลจริยธรรม / ข้อบังคับว่าด้วยจริยธรรมของหน่วยงาน · `O40` การขับเคลื่อนจริยธรรม / คณะกรรมการจริยธรรม ·
    `O41` มาตรการส่งเสริมคุณธรรมและความโปร่งใสภายในหน่วยงาน / รายงานผลการประเมิน ITA ประจำปี

---

## 3. กลยุทธ์ UX/UI

1. **ทำหน้า "ศูนย์รวมตัววัด ITA" (`/ita`)** — ตาราง Index รวบรวมลิงก์ O1–O41 ไว้ในหน้าเดียว
   เพื่อให้กรรมการประเมิน ITA คลิกตรวจสอบได้ง่ายและรวดเร็ว
2. **Dynamic Routes ใน Next.js** — `src/app/[lang]/ita/[code]/page.tsx` รับ `code = 'O1'`,
   `'O14'` เป็นต้น เพื่อดึงข้อมูลเอกสาร PDF/ข้อความจาก Postgres JSONB มาแสดงผลอัตโนมัติ
3. **แก้ปัญหาข้อมูลปริมาณมาก** — เมนู 41 ข้อต้องค้นหาได้ทันที จัดกลุ่มเป็นหมวด และแสดงสถานะกำกับ

### 3.1 ระบบนำทาง ITA แบบ Responsive (`src/components/ita-navigation.tsx`)

Component ประเภท Client (`'use client'`) ใช้ shadcn `Sheet`, `Accordion`, `Input`,
`Badge` และไอคอน Lucide:

- **Desktop (`lg+`):** **Sidebar** แบบพับได้ติดขอบซ้าย (`w-80`, `top-16`, เลื่อนอิสระ)
  หัวข้อ *“ดัชนีตัววัด ITA (O1–O41)”* พร้อม Badge `41`
- **มือถือ:** ซ่อน Sidebar แล้วใช้ **Floating Action Button** เปิด **Sheet Drawer**
  ด้านซ้าย (300–350px) แสดงเนื้อหาเดียวกัน
- **Instant Search** — พิมพ์ `O14` หรือ `จัดซื้อ` เมนูกรองหมวด/รายการทันที
- **Accordion Grouping** — 8 หมวดพับเก็บได้ เปิดหมวดยอดนิยม (`cat-1`, `cat-3`, `cat-6`) ไว้ก่อน
- **Active State Highlight** — ไฮไลต์รายการที่กำลังดู (`pathname === item.href`)

### 3.2 จุดแสดงสถานะความพร้อม

แต่ละตัววัดแสดงจุดสีต่อท้ายใน Sidebar:

- 🟢 **สีเขียว** (`bg-emerald-500`) — เอกสารครบถ้วน / พร้อมสำหรับการประเมิน
- 🟠 **สีส้ม** (`bg-amber-500`) — เอกสารไม่ครบ หรือเกินกำหนดอัปเดต (รอเจ้าหน้าที่อัปโหลด)

---

## 4. โครงสร้าง Route และ Layout

```text
src/app/[lang]/
└── ita/
    ├── layout.tsx         # Layout หลัก: Sidebar + โซนเนื้อหา
    ├── page.tsx           # หน้า Index ภาพรวม O1–O41 (Dashboard)
    └── [code]/
        └── page.tsx       # หน้ารายละเอียดรายตัววัด (เช่น /ita/O1, /ita/O14)
```

### 4.1 `ita/layout.tsx`

```tsx
import { ReactNode } from 'react';
import { ItaNavigation } from '@/components/ita-navigation';

interface ItaLayoutProps {
  children: ReactNode;
  params: Promise<{ lang: 'th' | 'en' }>;
}

export default async function ItaLayout({ children, params }: ItaLayoutProps) {
  const { lang } = await params;
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="flex flex-col lg:flex-row w-full">
        <ItaNavigation />
        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 lg:p-10 max-w-7xl">
          <div className="mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
```

- `min-w-0` บน `<main>` ป้องกันปัญหา Flexbox Child ทะลุขอบ (Overflow Bug) เมื่อมีตาราง/ข้อความยาว
- Sidebar กว้าง `w-80` (320px) และ Content มี `max-w-7xl` อ่านสบายตา
- Header หลักของเว็บไซต์ **ไม่ถูกเปลี่ยนแปลง** — Sidebar O1–O41 อยู่ในโซน `/ita` เท่านั้น (ดู §6)

### 4.2 หน้ารายละเอียดตัววัด (`ita/[code]/page.tsx`)

`getItaDetailByCode(code)` แก้ไข `code` (เช่น `O14`) เป็น
`{ code, title, description, lastUpdated, documents[] }`; ถ้าไม่รู้จักให้เรียก `notFound()`
หน้านี้แสดง:

- Breadcrumb ย้อนกลับไปภาพรวม O1–O41 + Badge `Indicator Code: O14`
- Header ของตัววัด: Badge รหัส, วันที่อัปเดตล่าสุด, ชื่อเรื่องและคำอธิบายสองภาษา
- **การ์ดเอกสารเปิดเผย** — ไฟล์แต่ละรายการพร้อมชื่อเรื่อง, ขนาด PDF, และปุ่มดาวน์โหลด
  (`target="_blank"`)

---

## 5. การส่งข้อมูลสถานะ (จุดสีบน Sidebar)

### 5.1 วิธีที่ 1: ดึงผ่าน Server Component (แนะนำ)

ดึงข้อมูลจากฐานข้อมูลฝั่ง Server แล้วส่ง Map สรุปให้ Sidebar:

```typescript
// src/lib/db/ita.ts
export type IndicatorStatusMap = Record<string, 'ready' | 'pending'>;

export async function getItaStatusMap(): Promise<IndicatorStatusMap> {
  const indicators = await db.query.itaIndicators.findMany({
    columns: { code: true, status: true },
  });
  const statusMap: IndicatorStatusMap = {};
  indicators.forEach((item) => { statusMap[item.code] = item.status as 'ready' | 'pending'; });
  return statusMap;
}
```

Layout เรียก `await getItaStatusMap()` แล้วส่ง `statusMap` ให้ `ItaNavigation`
(ตัววัดที่ไม่รู้จักให้ default เป็น `'pending'`)

### 5.2 วิธีที่ 2: ดึงผ่าน SWR / TanStack Query (อัปเดตทันที)

หากแอดมินอัปโหลดไฟล์ในหน้าฝั่งขวา แล้วต้องการให้จุดสีส้มบน Sidebar เปลี่ยนเป็นสีเขียวทันที
โดยไม่ต้อง Refresh ให้สร้าง Route Handler:

```typescript
// src/app/api/ita/statuses/route.ts
export async function GET() {
  const indicators = await db.query.itaIndicators.findMany({
    columns: { code: true, status: true },
  });
  const statusMap = indicators.reduce((acc, curr) => {
    acc[curr.code] = curr.status;
    return acc;
  }, {} as Record<string, string>);
  return NextResponse.json(statusMap);
}
```

…และใช้ `useSWR('/api/ita/statuses', fetcher, { refreshInterval: 10000 })` ใน Sidebar ฝั่ง Client

---

## 6. Header หลักคงเดิม 100%

Sidebar O1–O41 เป็นส่วนหนึ่งของ **Internal Layout เฉพาะโซน `/ita` เท่านั้น** —
ไม่แทนที่หรือปะปนกับเมนูหลักบนสุดของเว็บไซต์:

```text
+----------------------------------------------------------------------------------+
|  [โลโก้]  [หน้าแรก]  [เกี่ยวกับเรา]  [ข่าวสาร]  [ศูนย์ข้อมูล ITA]  [ติดต่อเรา]  <- Header หลัก (คงเดิม) |
+----------------------------------------------------------------------------------+
|  Sidebar ITA (O1–O41)          |  โซนเนื้อหาหลัก                                  |
|  ค้นหา: [ O14 ]                |  [Badge: O14] รายงานผลการจัดซื้อจัดจ้าง...          |
|  - 1. ข้อมูลพื้นฐาน              |                                                  |
|  - 3. จัดซื้อจัดจ้าง            |  [เอกสารเปิดเผย]                                   |
|    🟢 O11 แผนการจัดซื้อ...      |  1. รายงานสรุปผลการจัดซื้อประจำปี 2568.pdf          |
|    🟢 O14 รายงานผล...          |  2. สรุปผลวิเคราะห์การจัดซื้อ.pdf                 |
|    🟠 O15 คู่มือมาตรฐาน...      |                                                  |
+----------------------------------------------------------------------------------+
```

- Header (`src/components/main-header.tsx`) คงเมนูหลักตามปกติ พร้อมลิงก์ “ศูนย์ข้อมูล ITA”
- Root layout (`src/app/[lang]/layout.tsx`) วาง Header ไว้ชั้นนอกสุด เหนือ `{children}`
- ITA layout เพิ่ม Sidebar **เฉพาะหน้า `/ita/*`** โดย Sticky ใต้ Header (`top-16`)

---

## 7. ยืนยันตัวตนและสิทธิ์ (Better Auth RBAC)

งานประเมิน ITA 41 ตัววัดกระจายไปยังหลายสำนัก/กอง/ฝ่าย จึงต้องแบ่ง Role และ Scope ชัดเจน:

### 7.1 ตารางสิทธิ์ (RBAC Matrix)

| บทบาท (Role) | สิทธิ์ระดับตัววัด (ITA Permissions) | ขอบเขตการทำงาน (Scope) |
| --- | --- | --- |
| **Public / Visitor** | `read` (เฉพาะเอกสารที่อนุมัติแล้ว) | สาธารณะ |
| **Auditor (ป.ป.ช. / ผู้ตรวจ)** | `read` (รวมร่างเอกสารและประวัติอนุมัติ) | อ่านได้อย่างเดียวทั้งองค์กร |
| **Department Officer** | `create`, `read`, `update` (ร่าง/แก้ไข) | เฉพาะตัววัดใน **กอง/ฝ่าย ตัวเอง** (เช่น กองคลัง ดูแล O11–O17) |
| **Director / Head of Division** | `create`, `read`, `update`, `approve`, `publish` | อนุมัติเอกสารเฉพาะ **กอง/ฝ่าย ตัวเอง** |
| **ITA Coordinator (ผู้ประสานงาน)** | `create`, `read`, `update`, `approve`, `publish` | ดูแลและอนุมัติภาพรวม O1–O41 ทั้งองค์กร |
| **Super Admin** | `all_access` + `manage_users` | ผู้ดูแลระบบไอที |

### 7.2 การตั้งค่า Access Control (`src/lib/auth-permissions.ts`)

```typescript
import { createAccessControl } from 'better-auth/plugins/access';

// `user` / `session` เป็น statements ของปลั๊กอิน admin ของ Better Auth เอง —
// matrix เดียวกันนี้ใช้บังคับ endpoint ของมัน (listUsers, setRole, banUser, …) ด้วย
const statement = {
  itaDocument: ['create', 'read', 'update', 'delete', 'approve', 'publish', 'archive'],
  auditLog: ['read', 'export'],
  user: ['create', 'get', 'list', 'update', 'delete', 'ban', 'set-role', 'set-email', 'set-password', 'impersonate', 'impersonate-admins'],
  session: ['list', 'revoke'],
} as const;

export const ac = createAccessControl(statement);

export const roles = {
  public: ac.newRole({ itaDocument: ['read'] }),
  officer: ac.newRole({ itaDocument: ['create', 'read', 'update'] }),
  director: ac.newRole({
    itaDocument: ['create', 'read', 'update', 'approve', 'publish'],
    auditLog: ['read'],
  }),
  itaCoordinator: ac.newRole({
    itaDocument: ['create', 'read', 'update', 'approve', 'publish', 'archive'],
    auditLog: ['read', 'export'],
  }),
  superAdmin: ac.newRole({
    itaDocument: ['create', 'read', 'update', 'delete', 'approve', 'publish', 'archive'],
    auditLog: ['read', 'export'],
    user: ['create', 'get', 'list', 'update', 'delete', 'ban', 'set-role', 'set-email', 'set-password', 'impersonate'],
    session: ['list', 'revoke'],
  }),
};
```

### 7.3 การจำกัดสิทธิ์แบบ Department-Scoped

**เจ้าหน้าที่กองคลังไม่ควรเข้าไปแก้ไขเอกสาร O18 (บริหารบุคคล)** — Server Action ต้องตรวจ
ทั้งสิทธิ์ RBAC และกอง/ฝ่าย แล้วบันทึก Audit Log ใน Transaction เดียว:

```typescript
'use server';
// src/app/actions/ita-document.ts (โดยย่อ)
export async function approveItaDocument(documentId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error('401 Unauthorized');

  const canApprove = await auth.api.hasPermission({
    headers: await headers(),
    body: { permission: { itaDocument: ['approve'] } },
  });
  if (!canApprove) throw new Error('403 Forbidden');

  const doc = await db.itaDocument.findUnique({ where: { id: documentId } });
  if (!doc) throw new Error('404 Not Found');

  const isGlobalAdmin = ['superAdmin', 'itaCoordinator'].includes(session.user.role);
  const isSameDepartment = session.user.departmentId === doc.departmentId;
  if (!isGlobalAdmin && !isSameDepartment) {
    throw new Error('403 Forbidden: อนุมัติได้เฉพาะเอกสารของกอง/ฝ่ายตนเองเท่านั้น');
  }

  const updatedDoc = await db.$transaction(async (tx) => {
    const updated = await tx.itaDocument.update({
      where: { id: documentId },
      data: { status: 'published', approvedByUserId: session.user.id, approvedAt: new Date() },
    });
    await tx.auditLog.create({
      data: {
        action: 'APPROVE_DOCUMENT', entityId: documentId, userId: session.user.id,
        departmentId: session.user.departmentId,
        details: `อนุมัติเอกสารตัววัด ${doc.code} (${doc.title})`,
      },
    });
    return updated;
  });

  revalidatePath('/th/ita');
  return { success: true, data: updatedDoc };
}
```

### 7.4 UI Dashboard สำหรับผู้บริหารและแอดมิน (`src/components/ita-admin-table.tsx`)

ตารางรายการเอกสารรออนุมัติ โดยซ่อน/แสดงปุ่มตามสิทธิ์ RBAC ของผู้ใช้:

- Admin ภาพรวม (`superAdmin`, `itaCoordinator`) อนุมัติได้ทุกเอกสาร
- `director` อนุมัติได้เฉพาะเอกสารที่ `userDeptId === doc.departmentId`
- ผู้ใช้อื่นเห็นข้อความ “สิทธิ์เฉพาะ ผอ.{กอง}” แทนปุ่ม

---

## 8. Schema ฐานข้อมูล (Drizzle + PostgreSQL)

ตารางที่เสนอใน `src/db/schema.ts`:

| ตาราง | วัตถุประสงค์ |
| --- | --- |
| `department` | กอง/ฝ่ายของหน่วยงาน (`code` ไม่ซ้ำ, `nameTh`/`nameEn`) — หน่วยของขอบเขตสิทธิ์ |
| `user` / `session` / `account` / `verification` | ตาราง Better Auth + ฟิลด์ RBAC (`role`, `banned`, `departmentId`) |
| `itaDocument` | หนึ่งแถวต่อการเปิดเผยหนึ่งตัววัด: `code`, `fiscalYear`, ชื่อสองภาษา, `status` enum, ข้อมูลไฟล์, `departmentId`, `createdById`, `approvedById` (+ index บน code+year, department, status) |
| `itaDocumentVersion` | ประวัติเวอร์ชันเอกสาร (`versionNumber`, ข้อมูลไฟล์, `uploadedById`, `changeNote`) |
| `auditLog` | Audit trail (`action`, `details`, `ipAddress`, `userAgent`, `userId`, `departmentId`, `documentId`) |

นิยามหลัก:

```typescript
export const itaStatusEnum = pgEnum('ita_status', [
  'DRAFT', 'PENDING_REVIEW', 'REJECTED', 'PUBLISHED', 'ARCHIVED',
]);

// ฟิลด์เพิ่มในตาราง user สำหรับ RBAC / ขอบเขต
role: text('role').default('public').notNull(),
banned: boolean('banned').default(false),
departmentId: text('department_id').references(() => department.id, { onDelete: 'set null' }),
```

### 8.1 Lifecycle ของเอกสาร

`DRAFT → PENDING_REVIEW → (REJECTED ↺) → PUBLISHED` และ `ARCHIVED` สำหรับเอกสารปีเก่า
โดยมี `rejectionReason` บันทึกเหตุผลที่ส่งกลับแก้ไข

### 8.2 การเชื่อมต่อ Better Auth กับ Drizzle Adapter (`src/lib/auth.ts`)

```typescript
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin } from 'better-auth/plugins';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { ac, roles } from './auth-permissions';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: { user: schema.user, session: schema.session,
              account: schema.account, verification: schema.verification },
  }),
  plugins: [admin({ ac, roles, defaultRole: 'public' })],
});
```

---

## 9. Checklist ภาครัฐ (Government Compliance)

1. **Audit Trail Logging** — บันทึกทุกกิจกรรม (`CREATE`, `UPDATE`, `APPROVE`, `DELETE`)
   ลงตาราง `auditLog` พร้อม `userId`, `ipAddress`, `timestamp` สำหรับตรวจสอบย้อนหลัง
2. **Version Control** — ทุกการแก้ไขไฟล์สร้างเวอร์ชันใหม่ใน `itaDocumentVersion`
   (`v1.0`, `v1.1`, …) เพื่ออ้างอิงหลักฐานดั้งเดิมกรณี ป.ป.ช. ขอเรียกตรวจ
3. **Department / Org Scope** — โครงสร้างหน่วยงานย่อย (กอง/สำนัก/กลุ่มงาน) เป็นหน่วย
   ของการเป็นเจ้าของตัววัดและเอกสาร

---

## 10. คำสั่ง Migration

```bash
# 1. สร้างไฟล์ SQL Migration จาก Drizzle Schema
npx drizzle-kit generate

# 2. นำ Schema ลง PostgreSQL
npx drizzle-kit migrate
# หรือ npx drizzle-kit push
```

---

## 11. คำถามค้าง / ความต่างจากโค้ดปัจจุบัน

- โครงสร้างเปิดเผย 8 หมวดของแผนต่างจาก 4 กลุ่ม Dashboard ที่วางจำหน่ายแล้ว
  (`basic / procurement / hr / integrity`) — ต้องตัดสินใจว่าจะปรับกลุ่ม Dashboard
  หรือเก็บมุมมองทั้งสองไว้
- เส้นทางของแผนคือ `/about`, `/participation`, `/procurement`, `/hr`, `/finance`,
  `/governance`, `/e-services`, `/ita-reports`; เว็บไซต์ปัจจุบันมี `/e-services`,
  `/e-gp` และ `/ita-reports` อยู่แล้ว
- ตาราง department / versioning / audit-log และฟิลด์ lifecycle ของ
  `ita_documents` **นำไปปฏิบัติแล้ว** (`src/db/schema/governance.ts`, migration `0004`)
  และ **RBAC** ผ่าน Better Auth **นำไปปฏิบัติแล้ว** (`src/lib/auth-permissions.ts` +
  `src/app/actions/ita-document.ts`): บทบาท `officer / director / itaCoordinator / superAdmin`
  ควบคุมทั้งปลั๊กอิน admin และ server actions การส่งตรวจ / อนุมัติ / ตีกลับ โดยทุก action
  ตรวจทั้งสิทธิ์ **และ** ขอบเขตตามกอง/ฝ่าย ก่อนแก้ข้อมูล พร้อมเขียน audit log ใน
  transaction เดียวกัน ส่วน **UI** ตารางอนุมัติ (§7.4) และกล่องเอกสารรออนุมัติ **ยังไม่ได้นำไปปฏิบัติ**
  — actions คืนค่าที่ serialize ได้เพื่อรองรับ UI นั้น
