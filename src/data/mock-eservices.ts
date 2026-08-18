/**
 * OpenITA — e-Services mock dataset.
 *
 * Separated from the central `mock-data.ts` so the (large) e-services demo
 * data lives with the feature:
 *
 * - `mockEServices` — the external-catalog services (แนวทางที่ 2, /eservices):
 *   every entry carries a complete, structured 6-element citizen manual (ITA
 *   O28) derived from its flat fields via `buildCitizenManual` — fees default
 *   to "ไม่มีค่าธรรมเนียมในการขอรับบริการ" and documents to "ไม่มีรายการ
 *   เอกสารหลักฐาน" when none apply, so no manual element is ever blank
 *   (docs/eservices/build_in.md §3);
 * - `mockBasicEServices` — the on-site application catalog (แนวทางที่ 1,
 *   docs/eservices/build_in.md §1): complaints, welfare, information
 *   requests, assistance and booking, each with a complete 6-element manual
 *   plus a `formSchema` driving the dynamic form on
 *   /eservices/apply/[serviceCode].
 */
import type { EService } from "@/types/open-ita";
import type { BasicEServiceRow } from "@/db/schema/e-service-basic";
import { buildCitizenManual } from "@/lib/eservices";

/**
 * e-Services per the LAO e-Service menu structure: Citizen Services,
 * Business Services, and Tracking & Support. Status badges and guidance
 * (prerequisites, fees, processing time) follow the e-Service Design
 * Guidelines.
 */
const mockEServicesRaw: EService[] = [
  {
    id: "es-01",
    slug: "tax-payment",
    code: "ES-01",
    icon: "receipt",
    serviceUrl: "https://tax.thungsuk.go.th",
    manualUrl: "/eservices/tax-payment",
    sortOrder: 1,
    title: {
      th: "ชำระภาษีท้องถิ่นออนไลน์",
      en: "Pay local taxes online",
    },
    shortDesc: {
      th: "ชำระภาษีที่ดินและสิ่งปลูกสร้าง และภาษีป้าย ผ่าน QR PromptPay ได้ทันที",
      en: "Pay land & building and signage taxes instantly via QR PromptPay.",
    },
    description: {
      th: "บริการชำระภาษีที่ดินและสิ่งปลูกสร้าง และภาษีป้าย ผ่านช่องทางออนไลน์ ไม่ต้องเดินทางมาที่สำนักงาน ระบบรองรับการยืนยันตัวตนด้วย ThaID และออกใบเสร็จอิเล็กทรอนิกส์ให้ทันที",
      en: "Pay land & building and signage taxes online without visiting the office. The service supports ThaID national digital ID verification and issues an e-receipt instantly.",
    },
    category: "citizen",
    status: "online",
    audience: { th: "ประชาชนทั่วไป", en: "Citizens" },
    fees: { th: "ตามอัตราภาษีที่กฎหมายกำหนด", en: "As prescribed by law" },
    processingTime: {
      th: "ชำระได้ทันที ใบเสร็จภายใน 1 วันทำการ",
      en: "Instant payment; receipt within 1 business day",
    },
    prerequisites: [
      { th: "เลขประจำตัวผู้เสียภาษี หรือเลขที่บัญชีภาษี", en: "Taxpayer ID or tax account number" },
      { th: "บัญชีธนาคารพร้อม QR PromptPay", en: "Bank account enabled for QR PromptPay" },
    ],
    steps: [
      {
        title: { th: "ยืนยันตัวตน", en: "Verify your identity" },
        desc: { th: "เข้าสู่ระบบด้วยบัญชี ThaID หรือระบุเลขประจำตัวผู้เสียภาษี", en: "Sign in with ThaID or enter your taxpayer ID." },
      },
      {
        title: { th: "ตรวจสอบยอดภาษี", en: "Check the amount due" },
        desc: { th: "ระบบแสดงภาระภาษีที่ดินและสิ่งปลูกสร้าง หรือภาษีป้ายประจำปี", en: "The system shows your annual land & building or signage tax due." },
      },
      {
        title: { th: "ชำระเงินและดาวน์โหลดใบเสร็จ", en: "Pay and download your receipt" },
        desc: { th: "สแกน QR PromptPay เพื่อชำระเงิน แล้วดาวน์โหลดใบเสร็จอิเล็กทรอนิกส์", en: "Scan the QR PromptPay code to pay, then download your e-receipt." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-02",
    slug: "waste-fee",
    code: "ES-02",
    icon: "trash",
    serviceUrl: "https://waste.thungsuk.go.th",
    manualUrl: "/eservices/waste-fee",
    sortOrder: 2,
    title: {
      th: "ชำระค่าธรรมเนียมเก็บขยะและสิ่งปฏิกูล",
      en: "Pay waste & sanitation fees",
    },
    shortDesc: {
      th: "ชำระค่าธรรมเนียมขยะรายปีผ่านออนไลน์ พร้อมตรวจสอบยอดค้างชำระ",
      en: "Pay your annual waste collection fee online and check outstanding balances.",
    },
    description: {
      th: "ประชาชนสามารถชำระค่าธรรมเนียมการเก็บขนขยะมูลฝอยและสิ่งปฏิกูลประจำปีได้ทางออนไลน์ ตรวจสอบยอดค้างชำระตามบ้านเลขที่ และรับหลักฐานการชำระเงินได้ทันที",
      en: "Residents can pay the annual waste collection and sanitation fee online, check outstanding balances by house number, and receive proof of payment immediately.",
    },
    category: "citizen",
    status: "online",
    audience: { th: "ครัวเรือนในเขตตำบล", en: "Households in the subdistrict" },
    fees: { th: "ตามอัตราที่สภา อบต. กำหนด", en: "Per the council-approved rate" },
    processingTime: {
      th: "ชำระได้ทันที หลักฐานการชำระทันที", en: "Instant payment and confirmation",
    },
    prerequisites: [
      { th: "เลขที่บ้านในเขตบริการของ อบต.", en: "House number in the TSAO service area" },
    ],
    steps: [
      {
        title: { th: "ค้นหาบ้านเลขที่", en: "Find your house number" },
        desc: { th: "ระบุเลขที่บ้านเพื่อตรวจสอบยอดค่าธรรมเนียม", en: "Enter your house number to view the fee due." },
      },
      {
        title: { th: "ชำระเงิน", en: "Pay" },
        desc: { th: "ชำระผ่าน QR PromptPay หรือบัตรเครดิต/เดบิต", en: "Pay via QR PromptPay or credit/debit card." },
      },
      {
        title: { th: "รับหลักฐาน", en: "Get confirmation" },
        desc: { th: "ดาวน์โหลดใบเสร็จและบันทึกไว้เพื่อการตรวจสอบ", en: "Download your receipt and keep it for reference." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-03",
    slug: "welfare-registration",
    code: "ES-03",
    icon: "heart",
    serviceUrl: "https://welfare.thungsuk.go.th",
    manualUrl: "/eservices/welfare-registration",
    sortOrder: 3,
    title: {
      th: "ลงทะเบียนสวัสดิการสังคม",
      en: "Register for social welfare",
    },
    shortDesc: {
      th: "ลงทะเบียนเบี้ยยังชีพผู้สูงอายุ ผู้พิการ และเงินอุดหนุนเด็กแรกเกิด",
      en: "Register for elderly, disability and newborn child grants.",
    },
    description: {
      th: "ยื่นคำขอรับเบี้ยยังชีพผู้สูงอายุ เบี้ยความพิการ และเงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด ผ่านระบบออนไลน์ โดยเจ้าหน้าที่จะติดต่อกลับเพื่อนัดหมายยืนยันเอกสารตามขั้นตอน",
      en: "Apply online for elderly allowance, disability allowance and newborn child support grants. Staff will contact you to schedule an in-person document verification step.",
    },
    category: "citizen",
    status: "hybrid",
    audience: { th: "ผู้สูงอายุ ผู้พิการ ผู้ปกครองเด็กแรกเกิด", en: "Elderly, persons with disabilities, parents of newborns" },
    fees: { th: "ไม่มีค่าธรรมเนียม", en: "Free of charge" },
    processingTime: {
      th: "ภายใน 15 วันทำการหลังตรวจสอบเอกสาร", en: "Within 15 business days after document verification",
    },
    prerequisites: [
      { th: "บัตรประจำตัวประชาชนผู้ยื่นคำขอ", en: "Applicant's national ID card" },
      { th: "ทะเบียนบ้านในเขต อบต. ทุ่งสุข", en: "House registration in the Thung Suk TSAO area" },
    ],
    steps: [
      {
        title: { th: "กรอกแบบฟอร์มออนไลน์", en: "Complete the online form" },
        desc: { th: "กรอกข้อมูลผู้ยื่นคำขอและแนบเอกสารที่จำเป็น", en: "Fill in the applicant details and attach required documents." },
      },
      {
        title: { th: "นัดยืนยันเอกสาร", en: "Confirm documents in person" },
        desc: { th: "เจ้าหน้าที่นัดหมายเพื่อตรวจสอบเอกสารต้นฉบับ", en: "Staff schedule an appointment to verify original documents." },
      },
      {
        title: { th: "รับผลการอนุมัติ", en: "Receive the decision" },
        desc: { th: "ติดตามสถานะคำขอผ่านระบบ e-Tracking", en: "Track your application status via e-Tracking." },
      },
    ],
    documents: [
      { th: "สำเนาบัตรประชาชน", en: "Copy of national ID card" },
      { th: "สำเนาทะเบียนบ้าน", en: "Copy of house registration" },
      { th: "เอกสารอื่นตามประเภทสวัสดิการ", en: "Other documents per welfare type" },
    ],
    thaId: true,
  },
  {
    id: "es-04",
    slug: "requests-complaints",
    code: "ES-04",
    icon: "megaphone",
    serviceUrl: "https://citizen.thungsuk.go.th",
    manualUrl: "/eservices/requests-complaints",
    sortOrder: 4,
    title: {
      th: "แจ้งเรื่องร้องเรียนและคำขอทั่วไป",
      en: "General requests & complaints",
    },
    shortDesc: {
      th: "แจ้งตัดแต่งต้นไม้ ซ่อมไฟส่องสว่าง หรือร้องเรียนปัญหาสาธารณะ พร้อมติดตามผล",
      en: "Report tree trimming, streetlight repairs or public issues — and track progress.",
    },
    description: {
      th: "ประชาชนสามารถแจ้งคำขอหรือเรื่องร้องเรียนด้านสาธารณูปโภค เช่น การตัดแต่งกิ่งไม้ การซ่อมไฟส่องสว่างสาธารณะ หรือถนนชำรุด พร้อมแนบรูปถ่ายและติดตามสถานะการดำเนินการได้จากระบบ",
      en: "Citizens can submit requests or complaints about public utilities — such as tree trimming, streetlight repairs or damaged roads — attach photos, and track handling status in the system.",
    },
    category: "citizen",
    status: "online",
    audience: { th: "ประชาชนทั่วไป", en: "Citizens" },
    fees: { th: "ไม่มีค่าธรรมเนียม", en: "Free of charge" },
    processingTime: {
      th: "ตอบรับภายใน 3 วันทำการ", en: "Acknowledged within 3 business days",
    },
    prerequisites: [
      { th: "ตำแหน่งที่ตั้งของปัญหา (แผนที่หรือที่อยู่)", en: "Problem location (map pin or address)" },
    ],
    steps: [
      {
        title: { th: "แจ้งเรื่อง", en: "Submit the request" },
        desc: { th: "ระบุประเภทปัญหา ตำแหน่ง และแนบรูปถ่าย", en: "Choose the issue type, location and photos." },
      },
      {
        title: { th: "รับเลขติดตาม", en: "Get a tracking number" },
        desc: { th: "ระบบออกเลขอ้างอิงสำหรับติดตามความคืบหน้า", en: "A reference number is issued for tracking." },
      },
      {
        title: { th: "ติดตามผล", en: "Track progress" },
        desc: { th: "ติดตามสถานะการดำเนินการผ่านช่องทาง e-Tracking", en: "Follow the handling status via e-Tracking." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-05",
    slug: "business-license",
    code: "ES-05",
    icon: "briefcase",
    serviceUrl: "https://license.thungsuk.go.th",
    manualUrl: "/eservices/business-license",
    sortOrder: 5,
    title: {
      th: "ใบอนุญาตประกอบกิจการที่เป็นอันตรายต่อสุขภาพ",
      en: "Health & safety business licence",
    },
    shortDesc: {
      th: "ยื่นขอใบอนุญาตร้านอาหาร ร้านค้า อู่ซ่อมรถ และกิจการอื่นที่เข้าข่าย",
      en: "Apply for licences for food shops, retail stores, auto workshops and similar businesses.",
    },
    description: {
      th: "บริการยื่นคำขอใบอนุญาตประกอบกิจการที่เป็นอันตรายต่อสุขภาพ (ร้านอาหาร อู่ซ่อมรถ สถานที่จำหน่ายอาหาร ฯลฯ) ยื่นแบบออนไลน์ได้ แต่มักต้องมีการตรวจสถานที่ประกอบกิจการก่อนออกใบอนุญาต",
      en: "Apply for health-and-safety business licences (food establishments, auto workshops, food retailers, etc.). Applications can be submitted online; a site inspection is usually required before the licence is issued.",
    },
    category: "business",
    status: "inperson",
    audience: { th: "ผู้ประกอบการในพื้นที่", en: "Local business operators" },
    fees: {
      th: "ตามอัตราค่าธรรมเนียมใบอนุญาตในข้อบัญญัติ",
      en: "Per the licence fee schedule in local regulations",
    },
    processingTime: {
      th: "ภายใน 30 วันทำการหลังตรวจสถานที่", en: "Within 30 business days after the site inspection",
    },
    prerequisites: [
      { th: "สำเนาบัตรประชาชนผู้ยื่นคำขอ", en: "Copy of the applicant's ID card" },
      { th: "สำเนาทะเบียนบ้านหรือหลักฐานที่ตั้งกิจการ", en: "House registration or premises documents" },
      { th: "แผนผังสถานที่ประกอบกิจการ", en: "Floor plan of the premises" },
    ],
    steps: [
      {
        title: { th: "ยื่นคำขอออนไลน์", en: "Submit the application online" },
        desc: { th: "กรอกข้อมูลกิจการและแนบเอกสารประกอบ", en: "Provide business details and supporting documents." },
      },
      {
        title: { th: "ตรวจสถานที่", en: "Site inspection" },
        desc: { th: "เจ้าหน้าที่นัดตรวจสถานประกอบกิจการ ณ ที่ตั้ง", en: "Officers inspect the premises in person." },
      },
      {
        title: { th: "รับใบอนุญาต", en: "Receive the licence" },
        desc: { th: "ชำระค่าธรรมเนียมและรับใบอนุญาต ณ สำนักงาน", en: "Pay the fee and collect the licence at the office." },
      },
    ],
    documents: [
      { th: "สำเนาบัตรประชาชน", en: "Copy of ID card" },
      { th: "หลักฐานที่ตั้งกิจการ", en: "Premises documents" },
      { th: "แผนผังสถานที่", en: "Floor plan" },
    ],
    thaId: true,
  },
  {
    id: "es-06",
    slug: "building-permit",
    code: "ES-06",
    icon: "building",
    serviceUrl: "https://permit.thungsuk.go.th",
    manualUrl: "/eservices/building-permit",
    sortOrder: 6,
    title: {
      th: "ใบอนุญาตก่อสร้างและดัดแปลงอาคาร",
      en: "Building & construction permits",
    },
    shortDesc: {
      th: "ยื่นขออนุญาตก่อสร้าง ดัดแปลง รื้อถอน หรือเคลื่อนย้ายอาคาร",
      en: "Apply for permits to construct, alter, demolish or move buildings.",
    },
    description: {
      th: "ยื่นคำขออนุญาตก่อสร้าง ดัดแปลง รื้อถอน หรือเคลื่อนย้ายอาคารตามพระราชบัญญัติควบคุมอาคาร ยื่นเอกสารทางออนไลน์ได้ และนัดตรวจสอบหน้างานตามความจำเป็นของโครงการ",
      en: "Submit applications to construct, alter, demolish or relocate buildings under the Building Control Act. Documents can be filed online, with on-site inspections scheduled as needed.",
    },
    category: "business",
    status: "hybrid",
    audience: { th: "เจ้าของโครงการและผู้ประกอบการก่อสร้าง", en: "Project owners and construction businesses" },
    fees: {
      th: "ตามอัตราค่าธรรมเนียมในข้อบัญญัติท้องถิ่น", en: "Per the local fee schedule",
    },
    processingTime: {
      th: "ภายใน 45 วันทำการ หลังเอกสารครบถ้วน", en: "Within 45 business days after complete documents",
    },
    prerequisites: [
      { th: "โฉนดที่ดินหรือเอกสารสิทธิ์ที่ดิน", en: "Land title deed or proof of land rights" },
      { th: "แบบแปลนและรายการประกอบแบบ โดยวิศวกร/สถาปนิก", en: "Plans and specifications by an engineer/architect" },
    ],
    steps: [
      {
        title: { th: "ยื่นเอกสารออนไลน์", en: "File documents online" },
        desc: { th: "อัปโหลดแบบแปลน เอกสารสิทธิ์ และแบบฟอร์มคำขอ", en: "Upload plans, land documents and the application form." },
      },
      {
        title: { th: "ตรวจสอบเอกสาร", en: "Document review" },
        desc: { th: "เจ้าหน้าที่ตรวจสอบความครบถ้วนและเรียกชำระค่าธรรมเนียม", en: "Officers review completeness and collect the fee." },
      },
      {
        title: { th: "รับใบอนุญาต", en: "Receive the permit" },
        desc: { th: "ติดตามสถานะและนัดรับใบอนุญาต ณ สำนักงาน", en: "Track the status and collect the permit at the office." },
      },
    ],
    documents: [
      { th: "สำเนาเอกสารสิทธิ์ที่ดิน", en: "Copy of land title" },
      { th: "แบบแปลนและรายการประกอบแบบ", en: "Architectural/engineering plans" },
      { th: "หนังสือมอบอำนาจ (ถ้ามี)", en: "Power of attorney (if any)" },
    ],
    thaId: true,
  },
  {
    id: "es-07",
    slug: "track-application",
    code: "ES-07",
    icon: "search",
    serviceUrl: "https://citizen.thungsuk.go.th/track",
    manualUrl: "/eservices/track-application",
    sortOrder: 7,
    title: {
      th: "ติดตามสถานะคำขอ (e-Tracking)",
      en: "Track your application (e-Tracking)",
    },
    shortDesc: {
      th: "ตรวจสอบความคืบหน้าของคำขอด้วยเลขอ้างอิงหรือเลขบัตรประชาชน",
      en: "Check the progress of any application with a reference or ID number.",
    },
    description: {
      th: "ระบบติดตามสถานะคำขอแบบรวมศูนย์ ใช้เลขอ้างอิงจากใบตอบรับ หรือยืนยันตัวตนด้วย ThaID เพื่อดูความคืบหน้าของคำขอบริการต่าง ๆ เช่น สวัสดิการ ใบอนุญาต และเรื่องร้องเรียน",
      en: "A central application tracker. Use the reference number from your acknowledgement slip, or verify with ThaID, to see the progress of any service request — welfare, licences, complaints and more.",
    },
    category: "tracking",
    status: "online",
    audience: { th: "ผู้ยื่นคำขอทุกประเภท", en: "All applicants" },
    fees: { th: "ไม่มีค่าธรรมเนียม", en: "Free of charge" },
    processingTime: {
      th: "อัปเดตสถานะแบบเรียลไทม์", en: "Status updated in real time",
    },
    prerequisites: [
      { th: "เลขอ้างอิงคำขอ หรือบัญชี ThaID", en: "Application reference number or a ThaID account" },
    ],
    steps: [
      {
        title: { th: "ระบุข้อมูลคำขอ", en: "Enter request details" },
        desc: { th: "กรอกเลขอ้างอิงหรือยืนยันตัวตนด้วย ThaID", en: "Enter the reference number or sign in with ThaID." },
      },
      {
        title: { th: "ดูสถานะล่าสุด", en: "View the latest status" },
        desc: { th: "ระบบแสดงขั้นตอนปัจจุบันและผู้รับผิดชอบ", en: "The system shows the current stage and responsible officer." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-08",
    slug: "online-payment",
    code: "ES-08",
    icon: "credit-card",
    serviceUrl: "https://pay.thungsuk.go.th",
    manualUrl: "/eservices/online-payment",
    sortOrder: 8,
    title: {
      th: "ชำระเงินออนไลน์ (e-Payment)",
      en: "Pay online (e-Payment)",
    },
    shortDesc: {
      th: "ชำระค่าธรรมเนียมและค่าบริการทั้งหมดผ่าน QR PromptPay หรือบัตร",
      en: "Pay all fees and charges via QR PromptPay or card.",
    },
    description: {
      th: "ช่องทางชำระเงินออนไลน์กลางสำหรับค่าธรรมเนียมและค่าบริการทุกประเภทขององค์กร ผ่าน QR PromptPay บัตรเดบิต/เครดิต หรือช่องทางธนาคาร พร้อมออกใบเสร็จอิเล็กทรอนิกส์ทุกครั้ง",
      en: "A central online payment channel for every fee and charge of the organization — QR PromptPay, debit/credit card or bank channels — with an e-receipt issued every time.",
    },
    category: "tracking",
    status: "online",
    audience: { th: "ประชาชนและผู้ประกอบการ", en: "Citizens and businesses" },
    fees: {
      th: "ตามรายการที่เรียกเก็บ ไม่มีค่าธรรมเนียมธุรกรรมเพิ่ม", en: "Charges only; no additional transaction fees",
    },
    processingTime: {
      th: "ยืนยันเงินทันที", en: "Payment confirmed instantly",
    },
    prerequisites: [
      { th: "รหัสอ้างอิงการชำระเงินจากใบแจ้ง", en: "Payment reference from the notice" },
    ],
    steps: [
      {
        title: { th: "ระบุรหัสอ้างอิง", en: "Enter the reference" },
        desc: { th: "กรอกรหัสอ้างอิงจากใบแจ้งชำระเงิน", en: "Enter the reference from your payment notice." },
      },
      {
        title: { th: "เลือกช่องทางชำระเงิน", en: "Choose a payment channel" },
        desc: { th: "QR PromptPay บัตร หรือช่องทางธนาคาร", en: "QR PromptPay, card or bank channel." },
      },
      {
        title: { th: "รับใบเสร็จ", en: "Receive the receipt" },
        desc: { th: "ดาวน์โหลดใบเสร็จอิเล็กทรอนิกส์ทันที", en: "Download your e-receipt immediately." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: true,
  },
  {
    id: "es-09",
    slug: "service-manuals",
    code: "O28",
    icon: "book",
    serviceUrl: "https://e-service.thungsuk.go.th",
    manualUrl: "/eservices/service-manuals",
    sortOrder: 9,
    title: {
      th: "คู่มือบริการและอัตราค่าธรรมเนียม",
      en: "Service manuals & fee schedules",
    },
    shortDesc: {
      th: "ดาวน์โหลดคู่มือการให้บริการและอัตราค่าธรรมเนียมทุกประเภท",
      en: "Download public service manuals and fee schedules for every service.",
    },
    description: {
      th: "รวบรวมคู่มือการให้บริการประชาชน ประกาศอัตราค่าธรรมเนียม และขั้นตอนการดำเนินการของทุกบริการในที่เดียว พร้อมให้ดาวน์โหลดเป็นเอกสาร PDF",
      en: "All public service manuals, fee schedule announcements and service procedures in one place, available for download as PDF documents.",
    },
    category: "tracking",
    status: "online",
    audience: { th: "ประชาชนและผู้ประกอบการ", en: "Citizens and businesses" },
    fees: { th: "ไม่มีค่าธรรมเนียม", en: "Free of charge" },
    processingTime: {
      th: "ดาวน์โหลดได้ทันที", en: "Available for immediate download",
    },
    prerequisites: [{ th: "—", en: "—" }],
    steps: [
      {
        title: { th: "เลือกคู่มือที่ต้องการ", en: "Choose a manual" },
        desc: { th: "ค้นหาจากหมวดบริการหรือชื่อเอกสาร", en: "Browse by service category or document name." },
      },
      {
        title: { th: "ดาวน์โหลดเอกสาร", en: "Download the document" },
        desc: { th: "ดาวน์โหลด PDF หรือเปิดอ่านออนไลน์ได้ทันที", en: "Download the PDF or read it online." },
      },
    ],
    documents: [{ th: "—", en: "—" }],
    thaId: false,
  },
];

/**
 * LAO e-services for the /eservices module. Every entry carries a complete,
 * structured 6-element citizen manual (ITA O28) derived from its flat fields
 * via `buildCitizenManual` — fees default to "ไม่มีค่าธรรมเนียมในการขอรับบริการ"
 * and documents to "ไม่มีรายการเอกสารหลักฐาน" when none apply, so no manual
 * element is ever blank (docs/eservices/build_in.md §3).
 */
export const mockEServices: EService[] = mockEServicesRaw.map((service) => ({
  ...service,
  manualDetail: buildCitizenManual(service),
}));

/**
 * Basic (on-site) e-services — the Approach-1 catalog (docs/eservices/
 * build_in.md §1): complaints, welfare, information requests, assistance and
 * booking. Each carries a complete 6-element citizen manual (ITA O28 — no
 * blank elements; free services say "ไม่มีค่าธรรมเนียมในการขอรับบริการ" and
 * no-document services say "ไม่มีรายการเอกสารหลักฐาน") plus a `formSchema`
 * driving the dynamic application form on /eservices/apply/[serviceCode].
 */
export const mockBasicEServices: BasicEServiceRow[] = [
  {
    id: 1,
    serviceCode: "SERV-COMPLAINT",
    title: {
      th: "ยื่นเรื่องร้องเรียน/ร้องทุกข์ทั่วไป",
      en: "General complaints & grievances",
    },
    category: { th: "ยื่นคำร้อง", en: "Requests" },
    manualUrl: null,
    manualDetail: {
      serviceName: { th: "ยื่นเรื่องร้องเรียน/ร้องทุกข์ทั่วไป", en: "General complaints & grievances" },
      processSteps: [
        { th: "กรอกแบบฟอร์มแจ้งเรื่องทางออนไลน์ พร้อมระบุสถานที่และรายละเอียดปัญหา", en: "Fill the online form with the location and details of the issue" },
        { th: "เจ้าหน้าที่ตรวจสอบและแจ้งผลการรับเรื่องภายใน 3 วันทำการ", en: "Staff review and acknowledge the complaint within 3 business days" },
        { th: "ติดตามความคืบหน้าด้วยรหัสติดตาม (Tracking Code)", en: "Follow progress with the tracking code" },
      ],
      duration: { th: "ตอบรับภายใน 3 วันทำการ", en: "Acknowledged within 3 business days" },
      channels: [
        { th: "ออนไลน์ — ผ่านเว็บไซต์หน่วยงาน", en: "Online — via the agency website" },
        { th: "ยื่นด้วยตนเอง ณ สำนักงาน อบต. ทุ่งสุข", en: "In person at the Thung Suk TSAO office" },
        { th: "โทรศัพท์ 0-1234-5678", en: "Phone 0-1234-5678" },
      ],
      feeInfo: { th: "ไม่มีค่าธรรมเนียมในการขอรับบริการ", en: "No service fee is charged" },
      requiredDocuments: [{ th: "ไม่มีรายการเอกสารหลักฐาน", en: "No supporting documents required" }],
    },
    formSchema: [
      {
        name: "issueType",
        label: { th: "ประเภทเรื่อง", en: "Issue type" },
        type: "select",
        required: true,
        options: [
          { th: "ถนนชำรุด", en: "Damaged road" },
          { th: "ไฟฟ้าส่องสว่างดับ", en: "Streetlight outage" },
          { th: "ขยะมูลฝอย/สิ่งปฏิกูล", en: "Waste & sanitation" },
          { th: "อื่น ๆ", en: "Other" },
        ],
      },
      { name: "location", label: { th: "สถานที่เกิดปัญหา", en: "Location" }, type: "text", required: true },
      { name: "detail", label: { th: "รายละเอียดเรื่อง", en: "Details" }, type: "textarea", required: true },
    ],
    isActive: true,
    sortOrder: 1,
    createdAt: new Date("2026-08-01T00:00:00Z"),
    updatedAt: new Date("2026-08-01T00:00:00Z"),
  },
  {
    id: 2,
    serviceCode: "SERV-WELFARE",
    title: {
      th: "ขอรับสวัสดิการสังคม (เบี้ยยังชีพ)",
      en: "Social welfare registration (allowances)",
    },
    category: { th: "สวัสดิการ", en: "Welfare" },
    manualUrl: null,
    manualDetail: {
      serviceName: { th: "ขอรับสวัสดิการสังคม (เบี้ยยังชีพผู้สูงอายุ/ผู้พิการ)", en: "Social welfare registration (elderly / disability allowances)" },
      processSteps: [
        { th: "กรอกแบบฟอร์มลงทะเบียนออนไลน์ พร้อมแนบข้อมูลผู้ยื่นคำขอ", en: "Complete the online registration form with applicant details" },
        { th: "เจ้าหน้าที่นัดหมายตรวจสอบเอกสารต้นฉบับ", en: "Staff schedule an appointment to verify original documents" },
        { th: "รับผลการพิจารณาและติดตามสถานะด้วยรหัสติดตาม", en: "Receive the decision and track status with the tracking code" },
      ],
      duration: { th: "ภายใน 15 วันทำการหลังตรวจสอบเอกสาร", en: "Within 15 business days after document verification" },
      channels: [
        { th: "ออนไลน์ — ผ่านเว็บไซต์หน่วยงาน", en: "Online — via the agency website" },
        { th: "นัดยืนยันเอกสาร ณ สำนักงาน อบต. ทุ่งสุข", en: "Document verification at the Thung Suk TSAO office" },
      ],
      feeInfo: { th: "ไม่มีค่าธรรมเนียมในการขอรับบริการ", en: "No service fee is charged" },
      requiredDocuments: [
        { th: "สำเนาบัตรประจำตัวประชาชน", en: "Copy of national ID card" },
        { th: "สำเนาทะเบียนบ้าน", en: "Copy of house registration" },
        { th: "เอกสารอื่นตามประเภทสวัสดิการ", en: "Other documents per welfare type" },
      ],
    },
    formSchema: [
      {
        name: "welfareType",
        label: { th: "ประเภทสวัสดิการ", en: "Welfare type" },
        type: "select",
        required: true,
        options: [
          { th: "เบี้ยยังชีพผู้สูงอายุ", en: "Elderly allowance" },
          { th: "เบี้ยความพิการ", en: "Disability allowance" },
          { th: "เงินอุดหนุนเด็กแรกเกิด", en: "Newborn child grant" },
        ],
      },
      { name: "nationalId", label: { th: "เลขบัตรประจำตัวประชาชน", en: "National ID number" }, type: "text", required: true },
      { name: "address", label: { th: "ที่อยู่ปัจจุบัน", en: "Current address" }, type: "textarea", required: true },
      { name: "bankAccount", label: { th: "เลขบัญชีธนาคาร (สำหรับรับเงิน)", en: "Bank account (for payments)" }, type: "text" },
    ],
    isActive: true,
    sortOrder: 2,
    createdAt: new Date("2026-08-01T00:00:00Z"),
    updatedAt: new Date("2026-08-01T00:00:00Z"),
  },
  {
    id: 3,
    serviceCode: "SERV-INFO",
    title: {
      th: "ขอหนังสือรับรอง/ข้อมูลข่าวสาร",
      en: "Certificates & information requests",
    },
    category: { th: "ข้อมูลข่าวสาร", en: "Information" },
    manualUrl: null,
    manualDetail: {
      serviceName: { th: "ขอหนังสือรับรองหรือข้อมูลข่าวสารของราชการ", en: "Request official certificates or public information" },
      processSteps: [
        { th: "ระบุประเภทคำขอและรายละเอียดข้อมูลที่ต้องการ", en: "Specify the request type and the information needed" },
        { th: "เจ้าหน้าที่ตรวจสอบและแจ้งผลภายในเวลาที่กำหนด", en: "Staff review and respond within the statutory timeframe" },
        { th: "รับผลด้วยตนเองหรือทางอีเมล", en: "Receive the result in person or by email" },
      ],
      duration: { th: "ภายใน 15 วันทำการ (ตาม พ.ร.บ. ข้อมูลข่าวสารฯ)", en: "Within 15 business days (per the Official Information Act)" },
      channels: [
        { th: "ออนไลน์ — ผ่านเว็บไซต์หน่วยงาน", en: "Online — via the agency website" },
        { th: "ยื่นด้วยตนเอง ณ สำนักงาน อบต. ทุ่งสุข", en: "In person at the Thung Suk TSAO office" },
      ],
      feeInfo: { th: "ไม่มีค่าธรรมเนียมในการขอรับบริการ (เว้นแต่ค่าถ่ายเอกสารตามที่กฎหมายกำหนด)", en: "No service fee (except statutory photocopying charges)" },
      requiredDocuments: [
        { th: "สำเนาบัตรประจำตัวประชาชน", en: "Copy of national ID card" },
        { th: "หลักฐานการเป็นผู้มีส่วนได้ส่วนเสีย (ถ้ามี)", en: "Proof of interest (if applicable)" },
      ],
    },
    formSchema: [
      {
        name: "requestType",
        label: { th: "ประเภทคำขอ", en: "Request type" },
        type: "select",
        required: true,
        options: [
          { th: "หนังสือรับรองถิ่นที่อยู่", en: "Residency certificate" },
          { th: "คัดสำเนาเอกสารราชการ", en: "Copy of official documents" },
          { th: "ขอข้อมูลข่าวสารของราชการ", en: "Public information request" },
        ],
      },
      { name: "detail", label: { th: "รายละเอียดคำขอ", en: "Request details" }, type: "textarea", required: true },
    ],
    isActive: true,
    sortOrder: 3,
    createdAt: new Date("2026-08-01T00:00:00Z"),
    updatedAt: new Date("2026-08-01T00:00:00Z"),
  },
  {
    id: 4,
    serviceCode: "SERV-ASSIST",
    title: {
      th: "ขอรับความช่วยเหลือพื้นฐาน",
      en: "Basic assistance requests",
    },
    category: { th: "ความช่วยเหลือ", en: "Assistance" },
    manualUrl: null,
    manualDetail: {
      serviceName: { th: "ขอรับความช่วยเหลือพื้นฐาน (ผู้ด้อยโอกาส/น้ำอุปโภค-บริโภค)", en: "Basic assistance (disadvantaged persons / water supply)" },
      processSteps: [
        { th: "กรอกแบบฟอร์มระบุประเภทความช่วยเหลือที่ต้องการ", en: "Fill in the form with the type of assistance needed" },
        { th: "เจ้าหน้าที่ตรวจสอบข้อมูลและลงพื้นที่ประเมิน", en: "Staff verify the details and assess on site" },
        { th: "แจ้งผลการพิจารณาและดำเนินการช่วยเหลือ", en: "Notify the decision and arrange assistance" },
      ],
      duration: { th: "ภายใน 7 วันทำการหลังลงพื้นที่ประเมิน", en: "Within 7 business days after the on-site assessment" },
      channels: [
        { th: "ออนไลน์ — ผ่านเว็บไซต์หน่วยงาน", en: "Online — via the agency website" },
        { th: "โทรศัพท์ 0-1234-5678", en: "Phone 0-1234-5678" },
      ],
      feeInfo: { th: "ไม่มีค่าธรรมเนียมในการขอรับบริการ", en: "No service fee is charged" },
      requiredDocuments: [{ th: "ไม่มีรายการเอกสารหลักฐาน", en: "No supporting documents required" }],
    },
    formSchema: [
      {
        name: "assistType",
        label: { th: "ประเภทความช่วยเหลือ", en: "Assistance type" },
        type: "select",
        required: true,
        options: [
          { th: "ผู้ด้อยโอกาส/ผู้ป่วยติดเตียง", en: "Disadvantaged / bedridden persons" },
          { th: "น้ำอุปโภค-บริโภค", en: "Water supply" },
          { th: "อื่น ๆ", en: "Other" },
        ],
      },
      { name: "detail", label: { th: "รายละเอียดความต้องการ", en: "Needs details" }, type: "textarea", required: true },
    ],
    isActive: true,
    sortOrder: 4,
    createdAt: new Date("2026-08-01T00:00:00Z"),
    updatedAt: new Date("2026-08-01T00:00:00Z"),
  },
  {
    id: 5,
    serviceCode: "SERV-BOOKING",
    title: {
      th: "จองคิว/จองสถานที่",
      en: "Queue & venue booking",
    },
    category: { th: "การจอง", en: "Booking" },
    manualUrl: null,
    manualDetail: {
      serviceName: { th: "จองคิวเข้ารับบริการหรือขอใช้สถานที่ของหน่วยงาน", en: "Book a service queue or reserve agency facilities" },
      processSteps: [
        { th: "เลือกประเภทการจอง วันที่ และเวลาที่ต้องการ", en: "Choose the booking type, date and time" },
        { th: "เจ้าหน้าที่ยืนยันการจองภายใน 1 วันทำการ", en: "Staff confirm the booking within 1 business day" },
        { th: "รับการยืนยันและเข้ารับบริการตามเวลาที่นัดหมาย", en: "Receive the confirmation and attend at the scheduled time" },
      ],
      duration: { th: "ยืนยันภายใน 1 วันทำการ", en: "Confirmed within 1 business day" },
      channels: [
        { th: "ออนไลน์ — ผ่านเว็บไซต์หน่วยงาน", en: "Online — via the agency website" },
        { th: "โทรศัพท์ 0-1234-5678", en: "Phone 0-1234-5678" },
      ],
      feeInfo: { th: "ไม่มีค่าธรรมเนียมในการขอรับบริการ", en: "No service fee is charged" },
      requiredDocuments: [{ th: "ไม่มีรายการเอกสารหลักฐาน", en: "No supporting documents required" }],
    },
    formSchema: [
      {
        name: "bookingType",
        label: { th: "ประเภทการจอง", en: "Booking type" },
        type: "select",
        required: true,
        options: [
          { th: "จองคิวเข้ารับบริการ", en: "Service queue" },
          { th: "ห้องประชุม", en: "Meeting room" },
          { th: "สนามกีฬา", en: "Sports field" },
        ],
      },
      { name: "bookingDate", label: { th: "วันที่ต้องการ", en: "Preferred date" }, type: "date", required: true },
      {
        name: "bookingTime",
        label: { th: "ช่วงเวลา", en: "Time slot" },
        type: "select",
        required: true,
        options: [
          { th: "08.30–12.00 น.", en: "08:30–12:00" },
          { th: "13.00–16.30 น.", en: "13:00–16:30" },
        ],
      },
      { name: "detail", label: { th: "รายละเอียดเพิ่มเติม", en: "Additional details" }, type: "textarea" },
    ],
    isActive: true,
    sortOrder: 5,
    createdAt: new Date("2026-08-01T00:00:00Z"),
    updatedAt: new Date("2026-08-01T00:00:00Z"),
  },
];
