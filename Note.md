การออกแบบโครงสร้างเว็บไซต์เพื่อรองรับ **ตัววัด ITA ทั้ง 41 ข้อ (O1 - O41)** สำหรับหน่วยงานภาครัฐ/สถานศึกษา ตามเกณฑ์การประเมิน ITA (Integrity and Transparency Assessment) โดยทั่วไปจะแบ่งหน้าเว็บ (Pages / Routes) ออกเป็น **8 หมวดหมู่หลัก** เพื่อให้ประชาชนและกรรมการประเมินเข้าถึงได้ง่าย ดังนี้ครับ:

---

## 📂 โครงสร้างหน้าเว็บรองรับ ITA 41 ข้อ (O1 - O41)

```text
src/app/[lang]/
├── (home)                          # หน้าหลัก (Landing Page)
├── about/                          # 1. ข้อมูลพื้นฐาน (O1 - O9)
├── ITA-O10/                        # 2. การบริหารงาน & การมีส่วนร่วม (O10 - O17)
├── procurement/                    # 3. การจัดซื้อจัดจ้าง (O11 - O17)
├── hr/                             # 4. การบริหารและพัฒนาทรัพยากรบุคคล (O18 - O24)
├── finance/                        # 5. การจัดการเงิน/งบประมาณ (O20 - O24)
├── governance/                     # 6. การส่งเสริมความโปร่งใส & ป้องกันการทุจริต (O25 - O33)
├── e-services/                     # 7. การบริการ & ช่องทางติดต่อ (O34 - O38)
└── ita-reports/                    # 8. การประเมิน ITA & จริยธรรม (O39 - O41)

```

---

## 📄 รายชื่อหน้าเว็บที่ต้องมี แบ่งตามหมวดและรหัสตัววัด (O1 - O41)

### หมวดที่ 1: ข้อมูลพื้นฐานของหน่วยงาน (`/about`)

* **หน้า โครงสร้างและอำนาจหน้าที่ (`/about/structure`)**
* `O1` โครงสร้างการจัดองค์กร
* `O2` ข้อมูลผู้บริหารหลัก / คณะกรรมการ
* `O3` อำนาจหน้าที่ตามกฎหมาย


* **หน้า ยุทธศาสตร์และแผนการดำเนินงาน (`/about/strategy`)**
* `O4` แผนยุทธศาสตร์ / แผนพัฒนาหน่วยงาน
* `O5` แผนการดำเนินงานประจำปี
* `O6` รายงานการติดตามผลการดำเนินงานรอบ 6 เดือน
* `O7` รายงานผลการดำเนินงานประจำปี


* **หน้า กฎหมายและข้อบังคับ (`/about/laws`)**
* `O8` กฎหมาย / ระเบียบ / ข้อบังคับที่เกี่ยวข้อง


* **หน้า Q&A และกระดานถาม-ตอบ (`/about/faq`)**
* `O9` Q&A หรือศูนย์ตอบคำถามประชาชน



---

### หมวดที่ 2: การเปิดโอกาสให้มีส่วนร่วมและการปฏิบัติงาน (`/participation`)

* **หน้า การรับฟังความคิดเห็นและการมีส่วนร่วม (`/participation/public-hearings`)**
* `O10` ช่องทาง/กิจกรรมการเปิดโอกาสให้ประชาชนมีส่วนร่วมในการบริหารงาน



---

### หมวดที่ 3: การจัดซื้อจัดจ้างและการบริหารพัสดุ (`/procurement`)

* **หน้า ศูนย์ข้อมูลจัดซื้อจัดจ้าง (`/procurement`)**
* `O11` แผนการจัดซื้อจัดจ้างหรือการจัดหาพัสดุประจำปี
* `O12` ประกาศการจัดซื้อจัดจ้าง (e-GP / รายการจัดซื้อ)
* `O13` สรุปผลการจัดซื้อจัดจ้างประจำเดือน (สขร.1)
* `O14` รายงานผลการจัดซื้อจัดจ้างหรือการจัดหาพัสดุประจำปี
* `O15` คู่มือหรือมาตรฐานการจัดซื้อจัดจ้าง/แนวปฏิบัติตามมาตรฐาน
* `O16` รายงานการวิเคราะห์ผลการจัดซื้อจัดจ้างประจำปีที่ผ่านมา
* `O17` มาตรการตรวจสอบและป้องกันการทุจริตในการจัดซื้อจัดจ้าง



---

### หมวดที่ 4: การบริหารและการพัฒนาทรัพยากรบุคคล (`/hr`)

* **หน้า การบริหารงานบุคคล (`/hr`)**
* `O18` นโยบายการบริหารทรัพยากรบุคคล
* `O19` การดำเนินการตามนโยบายการบริหารทรัพยากรบุคคล
* `O20` หลักเกณฑ์การบริหารและพัฒนาทรัพยากรบุคคล (การสรรหา, บรรจุ, เลื่อนตำแหน่ง)
* `O21` รายงานผลการบริหารและพัฒนาทรัพยากรบุคคลประจำปี
* `O22` ประกาศรับสมัครงาน / ผลการคัดเลือกบุคลากร



---

### หมวดที่ 5: การบริหารงบประมาณและการเงิน (`/finance`)

* **หน้า งบประมาณและการคลัง (`/finance`)**
* `O23` แผนการใช้จ่ายงบประมาณประจำปี
* `O24` รายงานการใช้จ่ายงบประมาณประจำปี / รอบ 6 เดือน



---

### หมวดที่ 6: การส่งเสริมความโปร่งใสและมาตรการป้องกันการทุจริต (`/governance`)

* **หน้า มาตรการส่งเสริมความโปร่งใส (`/governance/transparency`)**
* `O25` แนวปฏิบัติการจัดการเรื่องร้องเรียนการทุจริตและผิดจริยธรรม
* `O26` ช่องทางแจ้งเบาะแส / ร้องเรียนการทุจริต
* `O27` ข้อมูลเชิงสถิติเรื่องร้องเรียนการทุจริตประจำปี
* `O28` ช่องทางการรับฟังความคิดเห็นเกี่ยวกับมาตรการป้องกันการทุจริต


* **หน้า การบริหารความเสี่ยงและการประเมินความเสี่ยง (`/governance/risk`)**
* `O29` การประเมินความเสี่ยงการทุจริตและประเวณีประจำปี
* `O30` การดำเนินการเพื่อจัดการความเสี่ยงการทุจริต


* **หน้า แผนส่งเสริมความโปร่งใสและการป้องกันการทุจริต (`/governance/anti-corruption`)**
* `O31` แผนปฏิบัติการป้องกันการทุจริต
* `O32` รายงานการติดตามผลการดำเนินงานป้องกันการทุจริต รอบ 6 เดือน
* `O33` รายงานผลการดำเนินงานป้องกันการทุจริตประจำปี



---

### หมวดที่ 7: การบริการประชาชนและ e-Services (`/e-services`)

* **หน้า บริการออนไลน์และคู่มือประชาชน (`/e-services`)**
* `O34` คู่มือหรือมาตรฐานการให้บริการประชาชน
* `O35` ข้อมูลเชิงสถิติการให้บริการประชาชน
* `O36` รายงานผลการสำรวจความพึงพอใจการให้บริการ
* `O37` ระบบการให้บริการออนไลน์ (e-Services)
* `O38` ระบบรับเรื่องร้องเรียนทั่วไป / ร้องเรียนการบริการ



---

### หมวดที่ 8: จริยธรรมและผลการประเมิน ITA (`/ita-reports`)

* **หน้า คุณธรรม จริยธรรม และผล ITA (`/ita-reports`)**
* `O39` ประมวลจริยธรรม / ข้อบังคับว่าด้วยจริยธรรมของหน่วยงาน
* `O40` การขับเคลื่อนจริยธรรม / คณะกรรมการจริยธรรม
* `O41` มาตรการส่งเสริมคุณธรรมและความโปร่งใสภายในหน่วยงาน / รายงานผลการประเมิน ITA ประจำปี



---

## 💡 คำแนะนำสำหรับการออกแบบ UX/UI

1. **ทำหน้า "ศูนย์รวมตัววัด ITA" (`/ita`):** ควรทำตาราง Index รวบรวมลิงก์ O1 - O41 ไว้ในหน้าเดียว เพื่อให้กรรมการประเมิน ITA คลิกตรวจสอบได้ง่ายและรวดเร็ว
2. **Dynamic Routes ใน Next.js:** สามารถใช้ Route `src/app/[lang]/ita/[code]/page.tsx` โดยส่ง `code = 'O1'`, `'O14'` เป็นต้น เพื่อดึงข้อมูลเอกสาร PDF/ข้อความจาก Postgres JSONB มาแสดงผลได้อัตโนมัติ



---

การออกแบบเมนูสำหรับ **ตัววัด ITA 41 ข้อ (O1–O41)** ให้ใช้งานง่าย ทันสมัย (Modern) และรองรับมือถืออย่างสมบูรณ์แบบ (Responsive & Adaptive) ต้องแก้ปัญหา **"ข้อมูลมีปริมาณมากและซับซ้อน"** ด้วยแนวคิดดังนี้ครับ:

---

### **UX/UI Strategy สำหรับ ITA Menu (41 ข้อ)**

1. **Desktop View (จอใหญ่):** ใช้ **Collapsible Sidebar (แถบด้านข้างแบบพับได้)** ที่แบ่งหมวดหมู่ออกเป็น 8 หมวดหลัก พร้อมระบบ **Instant Search (ค้นหาด่วน)** ที่กรองชื่อตัววัดได้ทันที
2. **Mobile View (จอมือถือ):** ซ่อน Sidebar ไว้ แล้วเปลี่ยนเป็น **Floating Action Button (ปุ่มลอย)** หรือ **Top Bar Menu** ที่กดเปิด **Off-canvas Drawer (Sheet หน้าต่างเลื่อนขวา/ซ้าย)** พร้อมระบบ Scroll แบบอิสระ เพื่อไม่ให้หน้าเว็บยาวเกินไป
3. **Hierarchy & Badges:** กำหนดรหัสชัดเจน (เช่น `O1`, `O14`) พร้อมสถานะกำกับ (เช่น ไอคอนติ๊กถูกหรือจำนวนไฟล์แนบ)

---

### **โครงสร้างโค้ด Responsive ITA Navigation Component**

สร้าง Component ชื่อ `src/components/ita-navigation.tsx` ที่รองรับทั้ง Desktop และ Mobile โดยใช้ Tailwind CSS และ Shadcn UI (เช่น `Sheet`, `Accordion`, `Input`):

```tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Search, 
  Menu, 
  ChevronRight, 
  FileText, 
  CheckCircle2, 
  ShieldCheck, 
  Building2, 
  Users, 
  Wallet, 
  Scale, 
  HeartHandshake, 
  BadgeHelp 
} from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ItaMenuCategory {
  id: string;
  title: string;
  icon: React.ReactNode;
  items: { code: string; label: string; href: string }[];
}

const itaCategories: ItaMenuCategory[] = [
  {
    id: 'cat-1',
    title: '1. ข้อมูลพื้นฐาน (O1–O9)',
    icon: <Building2 className="w-4 h-4 text-primary" />,
    items: [
      { code: 'O1', label: 'โครงสร้างการจัดองค์กร', href: '/th/ita/O1' },
      { code: 'O2', label: 'ข้อมูลผู้บริหาร', href: '/th/ita/O2' },
      { code: 'O3', label: 'อำนาจหน้าที่ตามกฎหมาย', href: '/th/ita/O3' },
      { code: 'O4', label: 'แผนยุทธศาสตร์ / แผนพัฒนา', href: '/th/ita/O4' },
      { code: 'O5', label: 'แผนการดำเนินงานประจำปี', href: '/th/ita/O5' },
      { code: 'O6', label: 'รายงานติดตามผลรอบ 6 เดือน', href: '/th/ita/O6' },
      { code: 'O7', label: 'รายงานผลประจำปี', href: '/th/ita/O7' },
      { code: 'O8', label: 'กฎหมายและระเบียบปฏิบัติ', href: '/th/ita/O8' },
      { code: 'O9', label: 'Q&A ศูนย์ถาม-ตอบ', href: '/th/ita/O9' },
    ],
  },
  {
    id: 'cat-2',
    title: '2. การมีส่วนร่วม (O10)',
    icon: <Users className="w-4 h-4 text-primary" />,
    items: [
      { code: 'O10', label: 'การเปิดโอกาสให้มีส่วนร่วม', href: '/th/ita/O10' },
    ],
  },
  {
    id: 'cat-3',
    title: '3. จัดซื้อจัดจ้าง (O11–O17)',
    icon: <FileText className="w-4 h-4 text-primary" />,
    items: [
      { code: 'O11', label: 'แผนการจัดซื้อจัดจ้างประจำปี', href: '/th/ita/O11' },
      { code: 'O12', label: 'ประกาศการจัดซื้อจัดจ้าง', href: '/th/ita/O12' },
      { code: 'O13', label: 'สรุปผลการจัดซื้อจัดจ้าง (สขร.1)', href: '/th/ita/O13' },
      { code: 'O14', label: 'รายงานผลการจัดซื้อจัดจ้าง', href: '/th/ita/O14' },
      { code: 'O15', label: 'คู่มือมาตรฐานจัดซื้อจัดจ้าง', href: '/th/ita/O15' },
      { code: 'O16', label: 'วิเคราะห์ผลจัดซื้อจัดจ้าง', href: '/th/ita/O16' },
      { code: 'O17', label: 'มาตรการตรวจสอบป้องกันทุจริต', href: '/th/ita/O17' },
    ],
  },
  {
    id: 'cat-4',
    title: '4. ทรัพยากรบุคคล (O18–O22)',
    icon: <HeartHandshake className="w-4 h-4 text-primary" />,
    items: [
      { code: 'O18', label: 'นโยบายบริหารทรัพยากรบุคคล', href: '/th/ita/O18' },
      { code: 'O19', label: 'การดำเนินการตามนโยบายบุคคล', href: '/th/ita/O19' },
      { code: 'O20', label: 'หลักเกณฑ์บริหารและพัฒนาบุคคล', href: '/th/ita/O20' },
      { code: 'O21', label: 'รายงานผลบริหารทรัพยากรบุคคล', href: '/th/ita/O21' },
      { code: 'O22', label: 'ประกาศรับสมัครงาน / คัดเลือก', href: '/th/ita/O22' },
    ],
  },
  {
    id: 'cat-5',
    title: '5. งบประมาณและการคลัง (O23–O24)',
    icon: <Wallet className="w-4 h-4 text-primary" />,
    items: [
      { code: 'O23', label: 'แผนการใช้จ่ายงบประมาณประจำปี', href: '/th/ita/O23' },
      { code: 'O24', label: 'รายงานการใช้จ่ายงบประมาณ', href: '/th/ita/O24' },
    ],
  },
  {
    id: 'cat-6',
    title: '6. ป้องกันการทุจริต (O25–O33)',
    icon: <ShieldCheck className="w-4 h-4 text-primary" />,
    items: [
      { code: 'O25', label: 'แนวปฏิบัติเรื่องร้องเรียนทุจริต', href: '/th/ita/O25' },
      { code: 'O26', label: 'ช่องทางแจ้งเบาะแสทุจริต', href: '/th/ita/O26' },
      { code: 'O27', label: 'ข้อมูลเชิงสถิติเรื่องร้องเรียน', href: '/th/ita/O27' },
      { code: 'O28', label: 'รับฟังความคิดเห็นป้องกันทุจริต', href: '/th/ita/O28' },
      { code: 'O29', label: 'ประเมินความเสี่ยงการทุจริต', href: '/th/ita/O29' },
      { code: 'O30', label: 'การจัดการความเสี่ยงทุจริต', href: '/th/ita/O30' },
      { code: 'O31', label: 'แผนปฏิบัติการป้องกันทุจริต', href: '/th/ita/O31' },
      { code: 'O32', label: 'รายงานติดตามผลป้องกันทุจริต 6 ด.', href: '/th/ita/O32' },
      { code: 'O33', label: 'รายงานผลปฏิบัติการป้องกันทุจริต', href: '/th/ita/O33' },
    ],
  },
  {
    id: 'cat-7',
    title: '7. การบริการประชาชน (O34–O38)',
    icon: <BadgeHelp className="w-4 h-4 text-primary" />,
    items: [
      { code: 'O34', label: 'คู่มือหรือมาตรฐานการให้บริการ', href: '/th/ita/O34' },
      { code: 'O35', label: 'สถิติการให้บริการประชาชน', href: '/th/ita/O35' },
      { code: 'O36', label: 'รายงานผลสำรวจความพึงพอใจ', href: '/th/ita/O36' },
      { code: 'O37', label: 'ระบบบริการออนไลน์ (e-Services)', href: '/th/ita/O37' },
      { code: 'O38', label: 'ระบบรับเรื่องร้องเรียนทั่วไป', href: '/th/ita/O38' },
    ],
  },
  {
    id: 'cat-8',
    title: '8. จริยธรรมและ ITA (O39–O41)',
    icon: <Scale className="w-4 h-4 text-primary" />,
    items: [
      { code: 'O39', label: 'ประมวลจริยธรรมของหน่วยงาน', href: '/th/ita/O39' },
      { code: 'O40', label: 'การขับเคลื่อนจริยธรรม', href: '/th/ita/O40' },
      { code: 'O41', label: 'มาตรการส่งเสริมคุณธรรมและความโปร่งใส', href: '/th/ita/O41' },
    ],
  },
];

export function ItaNavigation({ currentCode }: { currentCode?: string }) {
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // กรองรายการตามคำค้นหา (Search Filter)
  const filteredCategories = itaCategories.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) =>
        item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.label.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  const MenuContent = () => (
    <div className="space-y-4 py-4">
      {/* Search Bar ในเมนู */}
      <div className="px-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="ค้นหารหัส เช่น O14, O41..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
      </div>

      {/* Accordion Categories */}
      <Accordion type="multiple" defaultValue={['cat-1', 'cat-3', 'cat-6']} className="w-full">
        {filteredCategories.map((cat) => (
          <AccordionItem key={cat.id} value={cat.id} className="border-b border-border/60">
            <AccordionTrigger className="px-3 py-2 text-sm font-semibold hover:no-underline hover:bg-muted/50 rounded-md transition-colors">
              <div className="flex items-center gap-2 text-left">
                {cat.icon}
                <span className="line-clamp-1">{cat.title}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-1 pb-2 pl-4 pr-1 space-y-1">
              {cat.items.map((item) => {
                const isActive = pathname === item.href || currentCode === item.code;
                return (
                  <Link
                    key={item.code}
                    href={item.href}
                    onClick={() => setIsMobileOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={isActive ? 'secondary' : 'outline'} 
                        className="text-[10px] px-1.5 py-0 font-bold shrink-0"
                      >
                        {item.code}
                      </Badge>
                      <span className="line-clamp-1">{item.label}</span>
                    </div>
                    <ChevronRight className="w-3 h-3 opacity-50 shrink-0" />
                  </Link>
                );
              })}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Sidebar (แสดงผลเมื่อหน้าจอใหญ่กว่า lg) */}
      <aside className="hidden lg:block w-80 shrink-0 bg-card border-r border-border h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
        <div className="p-4 border-b border-border font-bold text-sm tracking-tight flex items-center justify-between">
          <span>ดัชนีตัววัด ITA (O1–O41)</span>
          <Badge variant="outline" className="text-xs">41 ตัววัด</Badge>
        </div>
        <MenuContent />
      </aside>

      {/* 2. Mobile Floating Button & Drawer (แสดงผลเฉพาะบนมือถือ/Tablet) */}
      <div className="lg:hidden fixed bottom-6 right-6 z-50">
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button size="lg" className="rounded-full shadow-lg gap-2 px-5 font-bold">
              <Menu className="w-5 h-5" /> เมนูตัววัด ITA (O1–O41)
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[300px] sm:w-[350px] overflow-y-auto p-0">
            <SheetHeader className="p-4 border-b border-border text-left">
              <SheetTitle className="text-base font-bold">ดัชนีตัววัด ITA (O1–O41)</SheetTitle>
            </SheetHeader>
            <MenuContent />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

```

---

### **จุดเด่นของโครงสร้างนี้**

1. **Adaptive & Responsive:** บนคอมพิวเตอร์จะเป็น Sidebar ติดขอบซ้าย (`sticky`) เลื่อนดูได้ไม่สะดุด แต่พอย่อลงจอมือถือจะแปลงร่างเป็น Floating Button ที่กดเรียก Sheet Drawer ออกมาได้อย่างลื่นไหล
2. **Instant Search Bar:** ผู้ประเมินหรือประชาชนสามารถพิมพ์ค้นหารหัส เช่น `O14` หรือพิมพ์คำว่า `จัดซื้อ` เมนูจะกรองแสดงเฉพาะหมวดที่เกี่ยวข้องทันที
3. **Active State Highlight:** มีระบบไฮไลต์แถบเมนูปัจจุบัน (`isActive`) อัตโนมัติ เพื่อให้ผู้ใช้งานรู้ว่ากำลังดูตัววัดข้อไหนอยู่
4. **Accordion Grouping:** แบ่งหมวดหมู่ O1-O41 เป็น 8 กลุ่มพับเก็บได้ (`Accordion`) ช่วยลดความรกของหน้าจอและค้นหาง่ายขึ้น



---

โครงสร้างไฟล์ **`layout.tsx`** ใน Next.js App Router (`src/app/[lang]/ita/layout.tsx`) สำหรับประกบคู่ **`ItaNavigation` Sidebar** ไว้ด้านข้างตลอดเวลา โดยที่หน้า Content หลักฝั่งขวาจะเปลี่ยนไปตาม Route/ตัววัดที่เลือกอย่างลื่นไหล

---

### **1. โครงสร้าง Directory และ Routing**

```text
src/app/[lang]/
└── ita/
    ├── layout.tsx         # 📐 Layout หลักที่คุม Sidebar + Main Content Zone
    ├── page.tsx           # 📊 หน้า Index ภาพรวม O1–O41 (Dashboard)
    └── [code]/
        └── page.tsx       # 📄 หน้ารายละเอียดรายตัววัด (เช่น /ita/O1, /ita/O14)

```

---

### **2. โค้ด `src/app/[lang]/ita/layout.tsx**`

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
      {/* Container หลักแบบ Flexbox */}
      <div className="flex flex-col lg:flex-row w-full">
        
        {/* 1. Sidebar ด้านข้าง (เลื่อนตาม sticky บน Desktop / เป็น Drawer บน Mobile) */}
        <ItaNavigation />

        {/* 2. Content Zone ฝั่งขวา */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 lg:p-10 max-w-7xl">
          <div className="mx-auto space-y-6">
            {children}
          </div>
        </main>

      </div>
    </div>
  );
}

```

---

### **3. ตัวอย่างหน้ารายละเอียดตัววัด (`src/app/[lang]/ita/[code]/page.tsx`)**

เมื่อเข้า URL เช่น `/th/ita/O14` เนื้อหาของหน้านี้จะถูกฉีดเข้าไปใน `{children}` ของ Layout ด้านบนทันที:

```tsx
import { notFound } from 'next/navigation';
import { FileText, Download, Calendar, ExternalLink, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

// Mock Data Resolver
async function getItaDetailByCode(code: string) {
  const codeUpper = code.toUpperCase();
  if (!codeUpper.startsWith('O')) return null;

  return {
    code: codeUpper,
    title: {
      th: codeUpper === 'O14' ? 'รายงานผลการจัดซื้อจัดจ้างหรือการจัดหาพัสดุประจำปี' : `ตัววัด ${codeUpper}`,
      en: `ITA Indicator ${codeUpper}`,
    },
    description: {
      th: 'แสดงรายงานสรุปผลการดำเนินงานจัดซื้อจัดจ้างรายปี พร้อมวิเคราะห์เปรียบเทียบงบประมาณตามเกณฑ์ ป.ป.ช.',
      en: 'Annual procurement execution summary report.',
    },
    lastUpdated: '12 สิงหาคม 2569',
    documents: [
      {
        id: 'doc-1',
        title: 'รายงานสรุปผลการจัดซื้อจัดจ้าง ประจำปีงบประมาณ พ.ศ. 2568 (ฉบับสมบูรณ์)',
        fileUrl: '/docs/procurement-2568.pdf',
        fileSize: '2.4 MB',
        type: 'pdf',
      },
      {
        id: 'doc-2',
        title: 'สรุปผลการวิเคราะห์การจัดซื้อจัดจ้างรายไตรมาส',
        fileUrl: '/docs/quarterly-analysis.pdf',
        fileSize: '1.1 MB',
        type: 'pdf',
      },
    ],
  };
}

export default async function ItaDetailPage({
  params,
}: {
  params: Promise<{ lang: 'th' | 'en'; code: string }>;
}) {
  const { lang, code } = await params;
  const data = await getItaDetailByCode(code);

  if (!data) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between">
        <Link
          href={`/${lang}/ita`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> ย้อนกลับไปภาพรวม O1–O41
        </Link>
        <Badge variant="outline" className="text-xs font-mono">
          Indicator Code: {data.code}
        </Badge>
      </div>

      {/* Main Header */}
      <div className="border-b border-border pb-4 space-y-2">
        <div className="flex items-center gap-2">
          <Badge className="text-sm font-bold bg-primary px-3 py-0.5">
            {data.code}
          </Badge>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> อัปเดตล่าสุด: {data.lastUpdated}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {data.title[lang]}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {data.description[lang]}
        </p>
      </div>

      {/* Document Downloads Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            เอกสารเปิดเผยและหลักฐานแนบ ({data.documents.length} รายการ)
          </CardTitle>
          <CardDescription>
            ดาวน์โหลดเอกสารฉบับเต็มเพื่อการตรวจสอบความโปร่งใส
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {data.documents.map((doc) => (
            <div
              key={doc.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 px-2 rounded-lg transition-colors"
            >
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-foreground">
                    {doc.title}
                  </h4>
                  <span className="text-xs text-muted-foreground">
                    ไฟล์ PDF • {doc.fileSize}
                  </span>
                </div>
              </div>
              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-primary border border-primary/30 hover:bg-primary/10 px-3 py-1.5 rounded-md transition-colors shrink-0"
              >
                <Download className="w-3.5 h-3.5" /> ดาวน์โหลดเอกสาร
              </a>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

```

---

### **💡 เทคนิคการจัดวาง UX ที่ได้จาก Layout นี้**

1. **`min-w-0` บน Main Element:** การใส่ class `min-w-0` บน `<main>` ช่วยป้องกันปัญหา Flexbox Child ทะลุขอบ (Overflow Bug) เมื่อมีตารางหรือข้อความยาวในหน้า Content
2. **Dynamic Route Parameter Check:** เมนู `ItaNavigation` สามารถอ่าน `pathname` จาก Next.js Router เพื่อเน้นแถบสี (Active State) บน Sidebar ตามรหัสตัววัดที่เปิดอยู่อย่างแม่นยำ
3. **Responsive Grid & Width Control:** กำหนดความกว้าง Sidebar ไว้ที่ `w-80` (320px) บนหน้าจอเดสก์ท็อป และส่วน Content มี `max-w-7xl` เพื่ออ่านสบายตา ไม่กว้างจนเกินไป



---

การนำสถานะความพร้อมของแต่ละตัววัด (เช่น `ready` = สีเขียว, `pending` = สีส้ม) มาแสดงกำกับไว้ในเมนู Sidebar ด้านข้างอย่างเรียลไทม์ ทำได้ด้วย **2 แนวทางหลัก** ขึ้นอยู่กับสถาปัตยกรรมที่เลือกใช้ครับ:

---

### **วิธีที่ 1: ดึงข้อมูลผ่าน Server Component แล้วส่งลงมายัง Sidebar (แนะนำสำหรับ Next.js App Router)**

เป็นแนวทางที่ดีที่สุดเพราะดึงข้อมูลจาก Database (เช่น PostgreSQL / Prisma / Drizzle) ที่ฝั่ง Server โดยตรง ไม่เสีย Performance และส่งข้อมูลเฉพาะที่เป็น JSON สรุปมาให้ Sidebar

#### **1. สร้าง Helper ดึงสถานะจาก Database (`src/lib/db/ita.ts`)**

```typescript
import { db } from '@/lib/db'; // หรือ ORM ที่ใช้งานอยู่
import { itaIndicators } from '@/lib/db/schema';

export type IndicatorStatusMap = Record<string, 'ready' | 'pending'>;

export async function getItaStatusMap(): Promise<IndicatorStatusMap> {
  // ดึงเฉพาะ code และ status จาก DB
  const indicators = await db.query.itaIndicators.findMany({
    columns: {
      code: true,
      status: true, // 'ready' | 'pending'
    },
  });

  // แปลง Array เป็น Map/Object เช่น { O1: 'ready', O2: 'pending', O14: 'ready' }
  const statusMap: IndicatorStatusMap = {};
  indicators.forEach((item) => {
    statusMap[item.code] = item.status as 'ready' | 'pending';
  });

  return statusMap;
}

```

---

#### **2. ปรับปรุง `ItaNavigation` Component ให้รับ Status Map**

รับ Prop `statusMap` เพื่อนำไปแสดงไอคอนจุดสีเขียว (`ready`) หรือจุดสีส้ม (`pending`) ต่อท้ายรหัสแต่ละตัววัด:

```tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, ChevronRight, CheckCircle2, Clock } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { itaCategories } from '@/data/ita-categories';
import type { IndicatorStatusMap } from '@/lib/db/ita';

interface ItaNavigationProps {
  statusMap?: IndicatorStatusMap;
}

export function ItaNavigation({ statusMap = {} }: ItaNavigationProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();

  return (
    <aside className="hidden lg:block w-80 shrink-0 bg-card border-r border-border h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
      <div className="p-4 border-b border-border font-bold text-sm flex items-center justify-between">
        <span>ดัชนีตัววัด ITA (O1–O41)</span>
        <Badge variant="outline" className="text-xs">41 ตัววัด</Badge>
      </div>

      <div className="p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="ค้นหารหัส เช่น O14..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
      </div>

      <Accordion type="multiple" defaultValue={['cat-1', 'cat-3']} className="w-full">
        {itaCategories.map((cat) => (
          <AccordionItem key={cat.id} value={cat.id} className="border-b border-border/60">
            <AccordionTrigger className="px-3 py-2 text-sm font-semibold hover:no-underline hover:bg-muted/50">
              <div className="flex items-center gap-2">
                {cat.icon}
                <span className="line-clamp-1">{cat.title}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-1 pb-2 pl-4 pr-1 space-y-1">
              {cat.items.map((item) => {
                const isActive = pathname === item.href;
                // ดึงสถานะของตัววัดนี้จาก statusMap (ถ้าไม่มี ให้ default เป็น pending)
                const status = statusMap[item.code] || 'pending';

                return (
                  <Link
                    key={item.code}
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors ${
                      isActive
                        ? 'bg-primary text-primary-foreground font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge
                        variant={isActive ? 'secondary' : 'outline'}
                        className="text-[10px] px-1.5 py-0 font-bold shrink-0"
                      >
                        {item.code}
                      </Badge>
                      <span className="truncate">{item.label}</span>
                    </div>

                    {/* 🟢/🟠 จุดแสดงสถานะความพร้อม */}
                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      {status === 'ready' ? (
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20"
                          title="พร้อมเผยแพร่"
                        />
                      ) : (
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-500/20"
                          title="รออัปเดตข้อมูล"
                        />
                      )}
                      <ChevronRight className="w-3 h-3 opacity-40" />
                    </div>
                  </Link>
                );
              })}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </aside>
  );
}

```

---

#### **3. ส่งข้อมูลใน `layout.tsx**`

ในไฟล์ `src/app/[lang]/ita/layout.tsx` ให้เรียกใช้ `getItaStatusMap()` แล้วส่งเข้า `ItaNavigation`:

```tsx
import { ItaNavigation } from '@/components/ita-navigation';
import { getItaStatusMap } from '@/lib/db/ita';

export default async function ItaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ดึงสถานะ DB ที่ฝั่ง Server แบบพร้อมกัน
  const statusMap = await getItaStatusMap();

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      {/* ส่ง statusMap ลงไปยัง Client Component */}
      <ItaNavigation statusMap={statusMap} />

      <main className="flex-1 min-w-0 p-6">
        {children}
      </main>
    </div>
  );
}

```

---

### **วิธีที่ 2: ดึงผ่าน SWR / TanStack Query (เหมาะหากมีการอัปโหลดไฟล์ในหน้าแล้วต้องการให้ Sidebar เปลี่ยนสีทันที)**

หากแอดมินทำการอัปโหลดไฟล์ในหน้าฝั่งขวา แล้วต้องการให้จุดสีส้มบน Sidebar เปลี่ยนเป็นสีเขียวทันทีโดยไม่ต้อง Refresh หน้าจอ ให้ใช้ **SWR** ดึงข้อมูลผ่าน Route Handler:

#### **1. สร้าง API Route (`src/app/api/ita/statuses/route.ts`)**

```typescript
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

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

#### **2. ใช้ `useSWR` ใน Client Sidebar**

```tsx
'use client';

import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function ItaNavigation() {
  // ดึงข้อมูลและ Auto Revalidate เมื่อมีการ mutate ข้อมูล
  const { data: statusMap } = useSWR('/api/ita/statuses', fetcher, {
    refreshInterval: 10000, // Sync ทุก 10 วินาที
  });

  const status = statusMap?.[item.code] || 'pending';

  // Render เหมือนวิธีที่ 1...
}

```

---

### **สรุป UI ของสถานะจุดสีบน Sidebar**

* 🟢 **สีเขียว (`bg-emerald-500`):** มีไฟล์เอกสารครบถ้วนแล้ว / พร้อมสำหรับการประเมิน
* 🟠 **สีส้ม (`bg-amber-500`):** เอกสารยังไม่ครบ หรือเกินกำหนดเวลาอัปเดต (รอเจ้าหน้าที่อัปโหลด)



---

เข้าใจครับ! หากต้องการให้ **Navigation Links หลักใน Header บนสุดยังคงเป็นเมนูตั้งเดิม** ของเว็บไซต์ โดยไม่ต้องถูกดแทนที่หรือปะปนกับตัววัด ITA 41 ข้อ

เราจะนำ **ITA Navigation Panel (Sidebar O1–O41)** มาจัดวางไว้เป็นส่วนหนึ่งของ **Internal Layout เฉพาะโซน ITA (`/ita/*`)** โดยที่ Header หลักด้านบนสุดยังทำหน้าที่นำทางไปยังเมนูหลักอื่นๆ ขององค์กรตามปกติครับ

---

### **โครงสร้างการจัดวาง Layout (Header คงเดิม)**

```text
+----------------------------------------------------------------------------------+
|  [Logo]   [หน้าแรก]  [เกี่ยวกับเรา]  [ข่าวสาร]  [ITA Center]  [ติดต่อเรา]   <- Header หลัก (คงเดิม)  |
+----------------------------------------------------------------------------------+
|  Sidebar ITA (O1–O41)          |  Main Content Zone                              |
|  --------------------          |  ------------------                             |
|  Search: [ O14      ]          |  [Badge: O14] รายงานผลการจัดซื้อจัดจ้าง...            |
|  - 1. ข้อมูลพื้นฐาน               |                                                  |
|  - 3. จัดซื้อจัดจ้าง             |  [เอกสารเปิดเผย]                                   |
|    🟢 O11 แผนการจัดซื้อ...      |  1. รายงานสรุปผลการจัดซื้อประจำปี 2568.pdf          |
|    🟢 O14 รายงานผล...          |  2. สรุปผลวิเคราะห์การจัดซื้อ.pdf                 |
|    🟠 O15 คู่มือมาตรฐาน...      |                                                  |
|  - 6. ป้องกันการทุจริต          |                                                  |
+----------------------------------------------------------------------------------+

```

---

### **1. Header หลักของเว็บไซต์ (`src/components/main-header.tsx`)**

Header นี้จะมี Nav Links หลักตามปกติ และไม่กระทบกระเทือนจากการเพิ่มระบบ ITA:

```tsx
import Link from 'next/link';

export function MainHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="text-primary">ORGANIZATION</span> LOGO
        </Link>

        {/* Main Nav Links (เมนูหลักคงเดิม) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">
            หน้าแรก
          </Link>
          <Link href="/about" className="hover:text-foreground transition-colors">
            เกี่ยวกับองค์กร
          </Link>
          <Link href="/news" className="hover:text-foreground transition-colors">
            ข่าวประชาสัมพันธ์
          </Link>
          {/* ลิงก์เข้าสู่ศูนย์ ITA */}
          <Link href="/th/ita" className="text-primary font-bold hover:underline">
            ศูนย์ข้อมูล ITA
          </Link>
          <Link href="/contact" className="hover:text-foreground transition-colors">
            ติดต่อเรา
          </Link>
        </nav>
      </div>
    </header>
  );
}

```

---

### **2. Root Layout รวม (`src/app/[lang]/layout.tsx`)**

วาง `MainHeader` ไว้ชั้นนอกสุด เพื่อให้แสดงผลในทุกๆ หน้าของเว็บไซต์:

```tsx
import { MainHeader } from '@/components/main-header';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>
        {/* Header หลักคงเดิมด้านบนสุด */}
        <MainHeader />
        
        {/* ส่วนเนื้อหาของแต่ละ Route */}
        {children}
      </body>
    </html>
  );
}

```

---

### **3. ITA Layout เฉพาะโซน (`src/app/[lang]/ita/layout.tsx`)**

โซน ITA จะมี Sidebar `ItaNavigation` ติดอยู่ด้านข้างเฉพาะตอนที่ผู้ใช้เข้ามาในหน้า `/ita` เท่านั้น โดยไม่กระทบกับ Header บนสุด:

```tsx
import { ItaNavigation } from '@/components/ita-navigation';
import { getItaStatusMap } from '@/lib/db/ita';

export default async function ItaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ดึงสถานะ DB สีเขียว/สีส้ม จาก DB
  const statusMap = await getItaStatusMap();

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-[calc(100vh-4rem)]">
      {/* Sidebar ITA O1–O41 ติดอยู่ฝั่งซ้ายเฉพาะโซน ITA */}
      <ItaNavigation statusMap={statusMap} />

      {/* โซนเนื้อหาตัววัดหลักฝั่งขวา */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 max-w-7xl">
        {children}
      </main>
    </div>
  );
}

```

---

### **สิ่งที่ได้รับการปรับปรุงตามโจทย์**

1. **Header คงเดิม 100%:** เมนูหลักบนสุด (เช่น หน้าแรก, ข่าวสาร, ติดต่อเรา) ทำงานแยกอิสระ ไม่รก ไม่ซ้อนทับกับตัววัด O1–O41
2. **Contextual Navigation:** เมื่อผู้ใช้คลิกเข้าเมนู "ศูนย์ข้อมูล ITA" หน้าจอจะแบ่งเป็น Sidebar O1–O41 ฝั่งซ้ายและเนื้อหาฝั่งขวาอย่างชัดเจน
3. **Responsive Sticky positioning:** บน Desktop ตัว Sidebar O1–O41 จะ Sticky อยู่ใต้ Header หลัก (`top-16`) พอดี ทำให้เลื่อนดูตัววัดได้อย่างต่อเนื่อง



---


การรวมแนวคิดการรองรับหน่วยงานภาครัฐและองค์กรขนาดใหญ่ (**Government & Enterprise Corporate**) เข้ากับระบบยืนยันตัวตนและการจัดการสิทธิ์ของ **Better Auth (RBAC)** จะช่วยให้ระบบ ITA (O1–O41) ของคุณปลอดภัย ได้มาตรฐานตามข้อกำหนดของ ป.ป.ช. และ พ.ร.บ. ดิจิทัลภาครัฐ

---

## 🏛️ 1. สถาปัตยกรรมสิทธิ์ (RBAC Matrix for Government/Corporate)

งานประเมิน ITA 41 ตัววัดในหน่วยงานภาครัฐ ถูกกระจายความรับผิดชอบไปยังหลายสำนัก/กอง/ฝ่าย จึงต้องแบ่ง **Role** และ **Scope** ชัดเจน:

| บทบาท (Role) | สิทธิ์ระดับตัววัด (ITA Permissions) | ขอบเขตการทำงาน (Scope) |
| --- | --- | --- |
| **Public / Visitor** | `read` (เฉพาะเอกสารที่อนุมัติแล้ว) | สิทธิ์ทั่วประเทศ / สาธารณะ |
| **Auditor (ป.ป.ช. / ผู้ตรวจ)** | `read` (รวมร่างเอกสารและประวัติอนุมัติ) | อ่านได้อย่างเดียวทั้งองค์กร |
| **Department Officer** | `create`, `read`, `update` (ร่าง/แก้ไข) | เฉพาะตัววัดใน **กอง/ฝ่าย ตัวเอง** (เช่น กองคลัง ดูแล O11–O17) |
| **Director / Head of Division** | `create`, `read`, `update`, `approve`, `publish` | อนุมัติเอกสารเฉพาะ **กอง/ฝ่าย ตัวเอง** |
| **ITA Coordinator (ผู้ประสานงาน)** | `create`, `read`, `update`, `approve`, `publish` | ดูแลและอนุมัติภาพรวม O1–O41 ทั้งองค์กร |
| **Super Admin** | `all_access` + `manage_users` | ผู้ดูแลระบบไอที |

---

## 🔐 2. การตั้งค่า Better Auth Access Control (`src/lib/auth-permissions.ts`)

กำหนด **Actions** และ **Roles** ด้วย `createAccessControl` ของ Better Auth:

```typescript
import { createAccessControl } from 'better-auth/plugins/access';

// 1. กำหนด Permissions สำหรับระบบ ITA และการบริหารจัดการ
const statement = {
  itaDocument: ['create', 'read', 'update', 'delete', 'approve', 'publish', 'archive'],
  auditLog: ['read', 'export'],
  userManagement: ['create', 'read', 'update', 'delete'],
} as const;

export const ac = createAccessControl(statement);

// 2. นิยาม Roles
export const roles = {
  // ประชาชนทั่วไป
  public: ac.newRole({
    itaDocument: ['read'],
  }),

  // เจ้าหน้าที่ผู้รับผิดชอบตัววัด
  officer: ac.newRole({
    itaDocument: ['create', 'read', 'update'],
  }),

  // ผู้อำนวยการ/หัวหน้ากอง (ผู้ตรวจอนุมัติ)
  director: ac.newRole({
    itaDocument: ['create', 'read', 'update', 'approve', 'publish'],
    auditLog: ['read'],
  }),

  // ผู้ประสานงาน ITA ประจำหน่วยงาน
  itaCoordinator: ac.newRole({
    itaDocument: ['create', 'read', 'update', 'approve', 'publish', 'archive'],
    auditLog: ['read', 'export'],
  }),

  // ผู้ดูแลระบบ
  superAdmin: ac.newRole({
    itaDocument: ['create', 'read', 'update', 'delete', 'approve', 'publish', 'archive'],
    auditLog: ['read', 'export'],
    userManagement: ['create', 'read', 'update', 'delete'],
  }),
};

```

---

## 🏢 3. การจำกัดสิทธิ์แบบ Department-Scoped (ผู้ใช้แก้ได้เฉพาะกองตัวเอง)

ในทางปฏิบัติ **เจ้าหน้าที่กองคลัง ไม่ควรเข้าไปแก้ไขเอกสาร O18 (บริหารบุคคล)** ได้ เราจึงต้องเพิ่มเงื่อนไข `departmentId` เข้าไปเช็คใน Server Actions หรือ Middleware

### **ตัวอย่าง Server Action เช็คสิทธิ์และกอง (`src/app/actions/ita-document.ts`)**

```typescript
'use server';

import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function approveItaDocument(documentId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error('401 Unauthorized: กรุณาเข้าสู่ระบบ');
  }

  // 1. ตรวจสอบสิทธิ์ Better Auth RBAC (ต้องมีสิทธิ์ approve)
  const canApprove = await auth.api.hasPermission({
    headers: await headers(),
    body: {
      permission: { itaDocument: ['approve'] },
    },
  });

  if (!canApprove) {
    throw new Error('403 Forbidden: คุณไม่มีสิทธิ์อนุมัติเอกสาร');
  }

  // 2. ดึงข้อมูลเอกสารเพื่อเช็ค Department Scope
  const doc = await db.itaDocument.findUnique({
    where: { id: documentId },
  });

  if (!doc) {
    throw new Error('404 Not Found: ไม่พบเอกสาร');
  }

  // 3. ตรวจสอบว่าผู้ใช้สั่งการในกองตัวเอง หรือเป็น Admin ภาพรวมหรือไม่
  const isGlobalAdmin = ['superAdmin', 'itaCoordinator'].includes(session.user.role);
  const isSameDepartment = session.user.departmentId === doc.departmentId;

  if (!isGlobalAdmin && !isSameDepartment) {
    throw new Error('403 Forbidden: คุณสามารถอนุมัติได้เฉพาะเอกสารของกอง/ฝ่ายตนเองเท่านั้น');
  }

  // 4. อัปเดตสถานะเอกสาร + บันทึก Audit Log (ข้อกำหนดภาครัฐ)
  const updatedDoc = await db.$transaction(async (tx) => {
    const updated = await tx.itaDocument.update({
      where: { id: documentId },
      data: {
        status: 'published',
        approvedByUserId: session.user.id,
        approvedAt: new Date(),
      },
    });

    // บันทึก Audit Trail ย้อนหลังตามมาตรฐานภาครัฐ
    await tx.auditLog.create({
      data: {
        action: 'APPROVE_DOCUMENT',
        entityId: documentId,
        userId: session.user.id,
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

---

## 🖥️ 4. UI Dashboard สำหรับผู้บริหารและแอดมิน (`src/components/ita-admin-table.tsx`)

หน้าจัดการแสดงรายการเอกสารที่รอการอนุมัติ โดยซ่อน/แสดงปุ่มกดตามสิทธิ์ RBAC ของผู้ใช้ที่เข้าใช้งาน:

```tsx
'use client';

import { createAuthClient } from 'better-auth/client';
import { adminClient } from 'better-auth/client/plugins';
import { CheckCircle2, RotateCcw, FileText, ShieldAlert, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const authClient = createAuthClient({
  plugins: [adminClient()],
});

interface ItaDocItem {
  id: string;
  code: string;
  title: string;
  departmentName: string;
  departmentId: string;
  uploadedBy: string;
  status: 'draft' | 'pending_review' | 'published';
}

export function ItaAdminApprovalTable({ docs }: { docs: ItaDocItem[] }) {
  const { data: session } = authClient.useSession();

  const userRole = session?.user?.role || 'public';
  const userDeptId = session?.user?.departmentId;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg">รายการรอตรวจอนุมัติเผยแพร่ (O1–O41)</h3>
        <Badge variant="outline" className="text-xs">
          เข้าใช้งานในฐานะ: <span className="font-bold ml-1 text-primary">{userRole}</span>
        </Badge>
      </div>

      <div className="border rounded-lg divide-y bg-card">
        {docs.map((doc) => {
          // คำนวณสิทธิ์การกดอนุมัติสำหรับแต่ละแถว
          const isGlobalAdmin = ['superAdmin', 'itaCoordinator'].includes(userRole);
          const isDeptDirector = userRole === 'director' && userDeptId === doc.departmentId;
          const canApprove = isGlobalAdmin || isDeptDirector;

          return (
            <div key={doc.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="font-bold">{doc.code}</Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Building2 className="w-3 h-3" /> {doc.departmentName}
                  </span>
                </div>
                <p className="font-semibold text-sm">{doc.title}</p>
                <p className="text-xs text-muted-foreground">นำเข้าโดย: {doc.uploadedBy}</p>
              </div>

              {/* ปุ่มดำเนินการตามสิทธิ์ */}
              <div className="flex items-center gap-2">
                {canApprove ? (
                  <>
                    <Button size="sm" variant="outline" className="text-rose-600 border-rose-200">
                      <RotateCcw className="w-3.5 h-3.5 mr-1" /> ส่งกลับแก้ไข
                    </Button>
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> อนุมัติเผยแพร่
                    </Button>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground italic flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" /> สิทธิ์เฉพาะ ผอ.{doc.departmentName}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

```

---

## 📋 5. สรุปฟีเจอร์สำคัญสำหรับองค์กร/ภาครัฐ (Government Checklist)

1. **Audit Trail Logging:** บันทึกทุกกิจกรรม (`CREATE`, `UPDATE`, `APPROVE`, `DELETE`) ลงใน Table `AuditLog` พร้อมข้อมูล `userId`, `ipAddress`, `timestamp` สำหรับการตรวจสอบย้อนหลัง
2. **Version Control:** มีระบบเก็บเวอร์ชันเอกสาร (เช่น `v1.0`, `v1.1`) เมื่อมีการแก้ไขไฟล์ เพื่ออ้างอิงหลักฐานดั้งเดิมกรณี ป.ป.ช. ขอเรียกตรวจ
3. **Multi-Tenant / Department Scope:** รองรับการแบ่งโครงสร้างหน่วยงานย่อย (เช่น กอง/สำนัก/กลุ่มงาน) อย่างเป็นระบบ



---


นี่คือตัวอย่าง **Drizzle ORM Schema** (`src/db/schema.ts`) สำหรับ PostgreSQL ที่ออกแบบมาเพื่อรองรับ **Better Auth**, โครงสร้างหน่วยงาน (**Department**), เอกสารประเมิน **ITA (O1–O41)** พร้อมระบบ **Version Control** และ **Audit Log** ครับ

---

### **`src/db/schema.ts`**

```typescript
import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  pgEnum,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ==========================================
// 1. ENUMS (สถานะเอกสาร ITA)
// ==========================================

export const itaStatusEnum = pgEnum('ita_status', [
  'DRAFT',          // ร่างเอกสาร (เห็นเฉพาะผู้สร้าง/เจ้าหน้าที่กอง)
  'PENDING_REVIEW', // รอหัวหน้าฝ่าย/ผอ. ตรวจสอบ
  'REJECTED',       // ส่งกลับแก้ไข
  'PUBLISHED',      // อนุมัติและเผยแพร่สู่สาธารณะแล้ว
  'ARCHIVED',       // จัดเก็บ/ยกเลิก (เอกสารปีเก่า)
]);

// ==========================================
// 2. ORGANIZATION / DEPARTMENT TABLE
// ==========================================

export const department = pgTable('department', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  code: text('code').notNull().unique(), // เช่น 'PROCUREMENT', 'HR', 'FINANCE'
  nameTh: text('name_th').notNull(),    // เช่น 'กองการพัสดุและทรัพย์สิน'
  nameEn: text('name_en'),              // เช่น 'Procurement and Assets Division'
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ==========================================
// 3. BETTER AUTH TABLES (USER, SESSION, ACCOUNT, VERIFICATION)
// ==========================================

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),

  // Better Auth RBAC Fields
  role: text('role').default('public').notNull(), // 'public', 'officer', 'director', 'itaCoordinator', 'superAdmin'
  banned: boolean('banned').default(false),
  banReason: text('ban_reason'),
  banExpires: timestamp('ban_expires'),

  // Corporate / Government Department Relationship
  departmentId: text('department_id').references(() => department.id, {
    onDelete: 'set null',
  }),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ==========================================
// 4. ITA DOCUMENTS & VERSIONING TABLES
// ==========================================

export const itaDocument = pgTable(
  'ita_document',
  {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    code: text('code').notNull(),                 // รหัสตัววัด เช่น 'O1', 'O14', 'O41'
    fiscalYear: integer('fiscal_year').default(2569).notNull(), // ปีงบประมาณ พ.ศ.
    titleTh: text('title_th').notNull(),          // ชื่อหัวข้อ/ชื่อเอกสารภาษาไทย
    titleEn: text('title_en'),                    // ชื่อภาษาอังกฤษ
    description: text('description'),
    status: itaStatusEnum('status').default('DRAFT').notNull(),
    rejectionReason: text('rejection_reason'),    // เหตุผลกรณีส่งกลับแก้ไข

    // File Metadata (ไฟล์เวอร์ชันปัจจุบัน)
    fileUrl: text('file_url').notNull(),
    fileName: text('file_name').notNull(),
    fileSize: integer('file_size').notNull(),     // ขนาดไฟล์ (Bytes)
    mimeType: text('mime_type').default('application/pdf').notNull(),

    // Department & User Scopes
    departmentId: text('department_id')
      .notNull()
      .references(() => department.id),
    createdById: text('created_by_id')
      .notNull()
      .references(() => user.id),
    approvedById: text('approved_by_id').references(() => user.id),
    approvedAt: timestamp('approved_at'),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_ita_doc_code_year').on(table.code, table.fiscalYear),
    index('idx_ita_doc_department').on(table.departmentId),
    index('idx_ita_doc_status').on(table.status),
  ]
);

// ตารางประวัติเวอร์ชันเอกสาร (Document Versioning)
export const itaDocumentVersion = pgTable('ita_document_version', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  documentId: text('document_id')
    .notNull()
    .references(() => itaDocument.id, { onDelete: 'cascade' }),
  versionNumber: integer('version_number').notNull(), // 1, 2, 3...
  fileUrl: text('file_url').notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size').notNull(),
  uploadedById: text('uploaded_by_id')
    .notNull()
    .references(() => user.id),
  changeNote: text('change_note'),               // บันทึกหมายเหตุการแก้ไข
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
});

// ==========================================
// 5. AUDIT TRAIL LOG TABLE (GOVERNMENT COMPLIANCE)
// ==========================================

export const auditLog = pgTable(
  'audit_log',
  {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    action: text('action').notNull(),             // e.g. 'CREATE_DOCUMENT', 'APPROVE_DOCUMENT'
    details: text('details'),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),

    // Relationships
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    departmentId: text('department_id').references(() => department.id, {
      onDelete: 'set null',
    }),
    documentId: text('document_id').references(() => itaDocument.id, {
      onDelete: 'set null',
    }),

    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_audit_user').on(table.userId),
    index('idx_audit_action').on(table.action),
    index('idx_audit_created_at').on(table.createdAt),
  ]
);

// ==========================================
// 6. DRIZZLE RELATIONS DEFINITIONS
// ==========================================

export const departmentRelations = relations(department, ({ many }) => ({
  users: many(user),
  documents: many(itaDocument),
  auditLogs: many(auditLog),
}));

export const userRelations = relations(user, ({ one, many }) => ({
  department: one(department, {
    fields: [user.departmentId],
    references: [department.id],
  }),
  sessions: many(session),
  accounts: many(account),
  createdDocuments: many(itaDocument, { relationName: 'docCreator' }),
  approvedDocuments: many(itaDocument, { relationName: 'docApprover' }),
  auditLogs: many(auditLog),
}));

export const itaDocumentRelations = relations(itaDocument, ({ one, many }) => ({
  department: one(department, {
    fields: [itaDocument.departmentId],
    references: [department.id],
  }),
  createdBy: one(user, {
    fields: [itaDocument.createdById],
    references: [user.id],
    relationName: 'docCreator',
  }),
  approvedBy: one(user, {
    fields: [itaDocument.approvedById],
    references: [user.id],
    relationName: 'docApprover',
  }),
  versions: many(itaDocumentVersion),
  auditLogs: many(auditLog),
}));

export const itaDocumentVersionRelations = relations(
  itaDocumentVersion,
  ({ one }) => ({
    document: one(itaDocument, {
      fields: [itaDocumentVersion.documentId],
      references: [itaDocument.id],
    }),
    uploadedBy: one(user, {
      fields: [itaDocumentVersion.uploadedById],
      references: [user.id],
    }),
  })
);

export const auditLogRelations = relations(auditLog, ({ one }) => ({
  user: one(user, {
    fields: [auditLog.userId],
    references: [user.id],
  }),
  department: one(department, {
    fields: [auditLog.departmentId],
    references: [department.id],
  }),
  document: one(itaDocument, {
    fields: [auditLog.documentId],
    references: [itaDocument.id],
  }),
}));

```

---

### **⚙️ วิธีตั้งค่า Better Auth ร่วมกับ Drizzle Adapter (`src/lib/auth.ts`)**

```typescript
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin } from 'better-auth/plugins';
import { db } from '@/db'; // instance ของ drizzle(client)
import * as schema from '@/db/schema';
import { ac, roles } from './auth-permissions';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  plugins: [
    admin({
      ac: ac,
      roles: roles,
      defaultRole: 'public',
    }),
  ],
});

```

---

### **🚀 คำสั่งการสร้าง Migration ของ Drizzle**

```bash
# 1. รัน Drizzle Kit เพื่อสร้างไฟล์ SQL Migration
npx drizzle-kit generate

# 2. Push หรือ Apply Schema ลงใน PostgreSQL Database
npx drizzle-kit migrate
# หรือ npx drizzle-kit push

```