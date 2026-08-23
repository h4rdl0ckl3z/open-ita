/**
 * OpenITA — Mock Corporate Content (features, testimonials, pricing, contact).
 * ⚠️ Do NOT import this file directly into UI components or pages.
 * Always go through `src/lib/data-service.ts`.
 */

import type { CorporateContent } from "@/types/open-ita";

export const mockCorporateContent: CorporateContent = {
  features: [
    {
      id: "feat-transparency",
      title: { th: "ความโปร่งใสครบวงจร", en: "Full transparency" },
      desc: {
        th: "เปิดเผยข้อมูลสำคัญขององค์กรทุกด้าน ตั้งแต่งบประมาณ การจัดซื้อจัดจ้าง ไปจนถึงผลการดำเนินงาน ตรวจสอบได้ทุกเวลา",
        en: "Key organizational data — budgets, procurement, performance — disclosed and verifiable at any time.",
      },
    },
    {
      id: "feat-digital",
      title: { th: "บริการดิจิทัลครบวงจร", en: "Digital services" },
      desc: {
        th: "ยื่นคำขอ ชำระค่าธรรมเนียม และติดตามสถานะได้ออนไลน์ ไม่ต้องเดินทางมาเสียเวลาที่สำนักงาน",
        en: "Submit requests, pay fees and track status online — no need to visit the office.",
      },
    },
    {
      id: "feat-open-data",
      title: { th: "ข้อมูลเปิดและชุดข้อมูล API", en: "Open data & APIs" },
      desc: {
        th: "ชุดข้อมูลมาตรฐานพร้อม API สำหรับนักพัฒนาและหน่วยงานที่ต้องการนำข้อมูลไปใช้ต่อ",
        en: "Standardized datasets with APIs for developers and organizations that want to reuse the data.",
      },
    },
    {
      id: "feat-accessibility",
      title: { th: "เข้าถึงได้ทุกกลุ่ม", en: "Accessible by design" },
      desc: {
        th: "รองรับการปรับขนาดตัวอักษร โหมดคอนทราสต์สูง และการใช้งานผ่านแป้นพิมพ์ตามมาตรฐาน WCAG 2.1",
        en: "Text scaling, high-contrast mode and keyboard navigation per WCAG 2.1.",
      },
    },
    {
      id: "feat-security",
      title: { th: "ปลอดภัยและเคารพความเป็นส่วนตัว", en: "Secure & private" },
      desc: {
        th: "ข้อมูลส่วนบุคคลถูกจัดเก็บอย่างปลอดภัยตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)",
        en: "Personal data is stored securely and handled under the PDPA.",
      },
    },
    {
      id: "feat-support",
      title: { th: "ทีมงานพร้อมช่วยเหลือ", en: "Dedicated support" },
      desc: {
        th: "เจ้าหน้าที่พร้อมให้คำปรึกษาและช่วยเหลือตลอดเวลาทำการ ทั้งทางโทรศัพท์ อีเมล และช่องทางออนไลน์",
        en: "Staff are available during office hours by phone, email and online channels.",
      },
    },
  ],
  testimonials: [
    {
      id: "testimonial-1",
      quote: {
        th: "ค้นหาข้อมูลเอกสารได้ง่ายมาก แค่นั่งที่บ้านก็ตรวจสอบงบประมาณของตำบลได้ทั้งหมด รู้สึกว่าเป็นองค์กรที่น่าเชื่อถือจริงๆ",
        en: "Finding documents is so easy — I can review the whole subdistrict budget from home. A truly trustworthy organization.",
      },
      author: { th: "คุณสมชาย วงษ์ดี", en: "Somchai Wongdee" },
      role: { th: "ประชาชนในพื้นที่", en: "Local resident" },
    },
    {
      id: "testimonial-2",
      quote: {
        th: "ประกาศจัดซื้อจัดจ้างเปิดเผยครบถ้วน มีเอกสารให้ดาวน์โหลดทุกขั้นตอน ทำให้ผู้ประกอบการรายเล็กอย่างผมมีโอกาสแข่งขันอย่างเป็นธรรม",
        en: "Procurement notices are fully published with downloadable documents at every step — small businesses like mine get a fair chance to compete.",
      },
      author: { th: "คุณปราณี ศรีสุวรรณ", en: "Pranee Srisuwan" },
      role: { th: "ผู้ประกอบการรายย่อย", en: "Small business owner" },
    },
    {
      id: "testimonial-3",
      quote: {
        th: "การร่วมทำงานกับทีมงานราบรื่นมาก ข้อมูลเปิดเผย ตรงเวลา และพร้อมรับฟังข้อเสนอแนะจากภาคประชาสังคมอย่างจริงใจ",
        en: "Working with the team has been smooth — data is open, on time, and they genuinely listen to civil-society feedback.",
      },
      author: { th: "คุณกมลชนก ใจดี", en: "Kamonchanok Jaidee" },
      role: { th: "ตัวแทนเครือข่ายภาคประชาสังคม", en: "Civil-society network representative" },
    },
  ],
  pricing: [
    {
      id: "tier-free",
      name: { th: "ประชาชน", en: "Resident" },
      price: { th: "ฟรี", en: "Free" },
      description: {
        th: "สำหรับประชาชนทั่วไปที่ต้องการติดตามข้อมูลข่าวสารและใช้บริการพื้นฐาน",
        en: "For residents who want to follow announcements and use basic services.",
      },
      features: [
        { th: "เข้าถึงข้อมูลเปิดทั้งหมด", en: "Access to all open data" },
        { th: "ดาวน์โหลดเอกสารราชการ", en: "Download official documents" },
        { th: "ติดตามประกาศจัดซื้อจัดจ้าง", en: "Track procurement notices" },
        { th: "รับการแจ้งเตือนผ่านเว็บพุช", en: "Web push notifications" },
      ],
      popular: false,
    },
    {
      id: "tier-business",
      name: { th: "ผู้ประกอบการ", en: "Business" },
      price: { th: "฿2,900 / ปี", en: "฿2,900 / yr" },
      description: {
        th: "สำหรับผู้ประกอบการที่ต้องการติดตามประมูลและนำข้อมูลไปใช้ประกอบการตัดสินใจ",
        en: "For businesses that follow tenders and use the data for decisions.",
      },
      features: [
        { th: "ทุกอย่างในแพ็กเกจประชาชน", en: "Everything in the Resident plan" },
        { th: "การแจ้งเตือนประกวดราคาตามหมวดหมู่", en: "Category-based tender alerts" },
        { th: "ดาวน์โหลดชุดข้อมูลแบบดิบ (CSV)", en: "Raw dataset downloads (CSV)" },
        { th: "เข้าถึงรายงานการจัดซื้อจัดจ้างย้อนหลัง", en: "Historical procurement reports" },
      ],
      popular: true,
    },
    {
      id: "tier-enterprise",
      name: { th: "องค์กร / หน่วยงาน", en: "Organization" },
      price: { th: "ตามตกลง", en: "Custom" },
      description: {
        th: "สำหรับหน่วยงานที่ต้องการเชื่อมต่อข้อมูลและบริการผ่าน API หรือความร่วมมือเชิงลึก",
        en: "For agencies that need API integrations or deeper collaboration.",
      },
      features: [
        { th: "ทุกอย่างในแพ็กเกจผู้ประกอบการ", en: "Everything in the Business plan" },
        { th: "การเข้าถึง API และเอกสารประกอบ", en: "API access with documentation" },
        { th: "ผู้ประสานงานโดยเฉพาะ", en: "Dedicated account manager" },
        { th: "ข้อตกลงระดับหน่วยงาน (MOU)", en: "Organization-level agreement (MOU)" },
      ],
      popular: false,
    },
  ],
};
