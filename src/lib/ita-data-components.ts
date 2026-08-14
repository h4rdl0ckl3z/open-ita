import type {
  ItaComponentStatus,
  ItaDataComponent,
  LocalizedText,
} from "@/types/open-ita";

/**
 * ITA data-component templates — the องค์ประกอบด้านข้อมูล checklist for an
 * indicator topic, derived from the NACC ITA 2569 manual (§6.5, OIT items
 * o1–o26) and reconciled to the project's O1–O41 model.
 *
 * The editor pre-fills a post's `content.components` from these templates;
 * staff then set a readiness status per item and attach evidence URLs. Each
 * manual component also carries the manual's requirement bullets
 * (สิ่งที่ต้องแสดง) so the editor can show staff exactly what to publish.
 * The lists are a starting point — the editor also allows adding custom
 * components, so a template never blocks entering a component the manual
 * does not name.
 */

/**
 * One OIT data component from the manual: bilingual title plus the
 * requirement bullets (สิ่งที่ต้องแสดง) the manual defines for it.
 */
interface ManualComponent {
  title: LocalizedText;
  requirements: LocalizedText[];
}

/** Manual OIT data components (คู่มือการประเมิน ITA 2569 §6.5). */
const MANUAL_COMPONENTS: Record<string, ManualComponent> = {
  o1: {
    title: { th: "โครงสร้างและอำนาจหน้าที่", en: "Structure, duties and authority" },
    requirements: [
      { th: "แผนผังโครงสร้างการแบ่งส่วนราชการพร้อมรายละเอียดตำแหน่งสำคัญ", en: "Organisation chart with key positions and internal divisions" },
      { th: "ข้อมูลเฉพาะที่อธิบายถึงหน้าที่และอำนาจของหน่วยงาน", en: "Information describing the agency's duties and powers" },
      { th: "กรณี อปท. แสดงผังโครงสร้างทั้งฝ่ายการเมืองและฝ่ายข้าราชการประจำ", en: "For local authorities: both political and civil-servant structures" },
      { th: "ต้องไม่เป็นการแสดงข้อมูลกฎหมายทั้งฉบับ", en: "Must not reproduce entire legal texts" },
    ],
  },
  o2: {
    title: { th: "ข้อมูลผู้บริหาร", en: "Executive information" },
    requirements: [
      { th: "ข้อมูลผู้บริหารสูงสุดและรองผู้บริหารสูงสุดที่ดำรงตำแหน่งปัจจุบัน", en: "Current head and deputy head of the agency" },
      { th: "แต่ละคนต้องมี: รูปถ่าย ชื่อ-นามสกุล ตำแหน่ง หน่วยงานภายใต้การกำกับดูแล และช่องทางการติดต่อ", en: "For each: photo, full name, position, units under supervision and contact channel" },
    ],
  },
  o3: {
    title: { th: "ข้อมูลการติดต่อและช่องทางการสอบถาม", en: "Contact details & Q&A channels" },
    requirements: [
      { th: "ที่อยู่ หมายเลขโทรศัพท์ อีเมลกลางของหน่วยงาน และแผนที่ Google Maps พร้อมปักหมุด", en: "Address, phone, central e-mail and a pinned Google Map" },
      { th: "ช่องทางสอบถามแบบสื่อสารสองทาง (Q&A) เช่น Messenger, Live Chat, Chatbot, Line OA, Web board", en: "Two-way Q&A channels: Messenger, Live Chat, Chatbot, Line OA, Web board" },
    ],
  },
  o4: {
    title: { th: "ข่าวประชาสัมพันธ์", en: "News & announcements" },
    requirements: [
      { th: "ข่าวที่เกี่ยวข้องกับการดำเนินงานตามภารกิจหลักของหน่วยงาน ปีงบประมาณ 2569", en: "News on the agency's core mission, FY 2026" },
      { th: "ข่าวการพัฒนาองค์กรที่เกี่ยวข้องกับการประเมิน ITA ปีงบประมาณ 2569", en: "Organisational development news linked to the ITA assessment, FY 2026" },
    ],
  },
  o5: {
    title: { th: "แผนยุทธศาสตร์หรือแผนพัฒนาหน่วยงาน", en: "Strategic / development plan" },
    requirements: [
      { th: "แผนระยะมากกว่า 1 ปีที่ครอบคลุมปีงบประมาณ 2569", en: "Plan spanning more than one FY, covering FY 2026" },
      { th: "ประกอบด้วย: ยุทธศาสตร์/กลยุทธ์/แนวทาง เป้าหมาย และตัวชี้วัด", en: "Includes: strategy/direction, targets and indicators" },
    ],
  },
  o6: {
    title: { th: "แผนและความก้าวหน้าในการดำเนินงานและการใช้งบประมาณ", en: "Plan, progress & budget usage" },
    requirements: [
      { th: "แผนการดำเนินงาน ปี 2569: โครงการ/กิจกรรม งบประมาณแต่ละโครงการ และช่วงระยะเวลา", en: "FY 2026 action plan: projects/activities, budgets and timelines" },
      { th: "ความก้าวหน้าไตรมาส 1–2 ปี 2569: ผลดำเนินงานและผลการใช้จ่ายงบประมาณแต่ละโครงการ", en: "Q1–Q2 progress: results and budget spending per project" },
    ],
  },
  o7: {
    title: { th: "รายงานผลการดำเนินงานประจำปี", en: "Annual performance report" },
    requirements: [
      { th: "ผลการดำเนินงานตามแผน ปีงบประมาณ 2568: ผลแต่ละโครงการ งบประมาณที่ได้รับจัดสรร ผลการใช้จ่าย และช่วงเวลา", en: "FY 2025 performance: results, allocated budgets, spending and timelines" },
    ],
  },
  o8: {
    title: { th: "คู่มือหรือแนวทางการปฏิบัติงานของเจ้าหน้าที่", en: "Staff work manual / guidelines" },
    requirements: [
      { th: "คู่มืออย่างน้อย 3 งาน แต่ละงานระบุ: ชื่องาน ขั้นตอนการปฏิบัติงาน ระยะเวลา และกฎหมายที่เกี่ยวข้อง", en: "Manuals for at least 3 jobs; each with title, procedures, duration and related laws" },
    ],
  },
  o9: {
    title: { th: "คู่มือหรือแนวทางการขอรับบริการ", en: "Service request handbook" },
    requirements: [
      { th: "คู่มืออย่างน้อย 3 งาน แต่ละงานระบุ: ชื่องาน ขั้นตอนการขอรับบริการ ระยะเวลา ช่องทางให้บริการ ค่าธรรมเนียม และเอกสารหลักฐานประกอบ", en: "Handbooks for at least 3 services; each with title, steps, duration, channels, fees and required documents" },
    ],
  },
  o10: {
    title: { th: "ระบบการให้บริการผ่านช่องทางออนไลน์ (E-Service)", en: "Online services (E-Service)" },
    requirements: [
      { th: "ระบบ E-Service แบบ END-TO-END ที่ผู้ขอรับบริการไม่ต้องเดินทางมายังจุดให้บริการ", en: "End-to-end E-Service that needs no physical visit" },
      { th: "รายละเอียดวิธีการใช้งาน เข้าถึงหรือเชื่อมโยงได้จากเว็บไซต์หลัก", en: "Usage instructions reachable from the main website" },
      { th: "สถิติการขอรับบริการ ปี 2568: ชื่องานและจำนวนผู้รับบริการรายเดือน/รายไตรมาส ครบ 1 ปีงบประมาณ", en: "FY 2025 usage statistics: service name and monthly/quarterly counts across the full FY" },
    ],
  },
  o11: {
    title: { th: "สรุปผลการจัดซื้อจัดจ้างหรือการจัดหาพัสดุรายเดือน (สขร.1)", en: "Monthly procurement summary (สขร.1)" },
    requirements: [
      { th: "รายเดือน ไตรมาส 1–2 ปี 2569 ระบุ: งาน วงเงิน ราคากลาง วิธีซื้อ ผู้เสนอราคา ราคาที่เสนอ ผู้ชนะ ราคาที่ตกลง เหตุผล และเลขที่/วันที่สัญญา", en: "Monthly, Q1–Q2 FY 2026: item, budget, mid-price, method, bidders, offers, winner, agreed price, rationale and contract no./date" },
      { th: "เผยแพร่อย่างน้อย 2 รูปแบบไฟล์: .pdf และ .xls หรือ .csv", en: "Publish in at least 2 file formats: .pdf and .xls or .csv" },
    ],
  },
  o12: {
    title: { th: "รายงานสรุปผลการจัดซื้อจัดจ้างหรือการจัดหาพัสดุประจำปี", en: "Annual procurement results report" },
    requirements: [
      { th: "ภาพรวมปี 2568: จำนวนโครงการและงบประมาณจำแนกตามวิธีซื้อ ปัญหา/อุปสรรค และข้อเสนอแนะ", en: "FY 2025 overview: projects and budgets by method, problems and recommendations" },
      { th: "สรุปรายเดือน (สขร.1) ปี 2568 ในรูปแบบไฟล์อย่างน้อย 2 รูปแบบ (.pdf + .xls/.csv)", en: "FY 2025 monthly summary (สขร.1) in at least 2 file formats (.pdf + .xls/.csv)" },
    ],
  },
  o13: {
    title: { th: "หลักเกณฑ์และแผนการบริหารและพัฒนาทรัพยากรบุคคล", en: "HR management & development criteria and plans" },
    requirements: [
      { th: "หลักเกณฑ์: การสรรหา/คัดเลือก การบรรจุ/แต่งตั้ง การย้าย/โอน/เลื่อน และการประเมินผล", en: "Criteria: recruitment, appointment, transfer/promotion and performance appraisal" },
      { th: "แผนบริหารและแผนพัฒนาทรัพยากรบุคคล ปี 2569 พร้อมรายการ งบประมาณ และช่วงระยะเวลา", en: "FY 2026 HR management & development plans with items, budgets and timelines" },
    ],
  },
  o14: {
    title: { th: "รายงานผลการบริหารและพัฒนาทรัพยากรบุคคล", en: "HR management & development results" },
    requirements: [
      { th: "ผลการบริหารฯ ปี 2568: รายการ ผลดำเนินงาน ช่วงเวลา และสถิติกรอบอัตรากำลัง ณ 30 ก.ย. 2568", en: "FY 2025 HR management results, timelines and staffing framework as of 30 Sep 2025" },
      { th: "ผลการพัฒนา ปี 2568: โครงการ/กิจกรรม ผลดำเนินงาน ผลการใช้จ่ายงบประมาณ และช่วงเวลา", en: "FY 2025 development results: activities, outcomes, budget spending and timelines" },
    ],
  },
  o15: {
    title: { th: "ประมวลจริยธรรมและการขับเคลื่อนจริยธรรม", en: "Code of ethics & its implementation" },
    requirements: [
      { th: "ประมวลจริยธรรมเจ้าหน้าที่รัฐ (กรณี อปท. ต้อง 3 ฉบับ: ผู้บริหารท้องถิ่น สมาชิกสภาท้องถิ่น และพนักงานส่วนท้องถิ่น)", en: "Code of ethics (local authorities need 3: executive, council members and staff)" },
      { th: "ผลการเสริมสร้างมาตรฐานจริยธรรม: คำสั่งแต่งตั้งคณะทำงาน Dos & Don'ts และผลการฝึกอบรม/กิจกรรม ปี 2569", en: "Ethics implementation: committee order, Dos & Don'ts and FY 2026 training/activities" },
    ],
  },
  o16: {
    title: { th: "แนวปฏิบัติการจัดการเรื่องร้องเรียนการทุจริตและประพฤติมิชอบ", en: "Corruption complaint handling guidelines" },
    requirements: [
      { th: "คู่มือ/แนวทางระบุ: รายละเอียดข้อมูลที่ผู้ร้องควรรู้ ช่องทางแจ้ง ขั้นตอนการจัดการ ส่วนงานที่รับผิดชอบ และระยะเวลาดำเนินการ", en: "Guidelines with: info for complainants, channels, handling steps, responsible unit and timeline" },
    ],
  },
  o17: {
    title: { th: "ช่องทางแจ้งเรื่องร้องเรียนการทุจริตและประพฤติมิชอบ", en: "Corruption complaint channels" },
    requirements: [
      { th: "ช่องทางออนไลน์แยกจากช่องทางร้องเรียนทั่วไป ปกปิดข้อมูลผู้แจ้ง และเข้าถึงได้จากหน้าแรกเว็บไซต์", en: "Separate online channel, whistleblower protection, reachable from the homepage" },
      { th: "เชื่อมโยงช่องทางของสำนักงาน ป.ป.ช. และสำนักงาน ป.ป.ท.", en: "Links to the NACC and PACC channels" },
    ],
  },
  o18: {
    title: { th: "ข้อมูลสถิติเรื่องร้องเรียนการทุจริตและประพฤติมิชอบ", en: "Corruption complaint statistics" },
    requirements: [
      { th: "สถิติรายเดือน ปี 2568: เรื่องระหว่างดำเนินการ เรื่องแล้วเสร็จ และจำนวนเรื่องทั้งหมด จำแนกตามประเภท", en: "Monthly FY 2025 stats: pending, completed and total complaints by type" },
      { th: "เผยแพร่ในรูปแบบไฟล์อย่างน้อย 2 รูปแบบ (.pdf + .xls/.csv)", en: "Publish in at least 2 file formats (.pdf + .xls/.csv)" },
    ],
  },
  o19: {
    title: { th: "ผลการเปิดโอกาสให้มีส่วนร่วม", en: "Public participation outcomes" },
    requirements: [
      { th: "ผลการมีส่วนร่วม ปี 2569 ระบุ: ประเด็น/เรื่อง สรุปข้อมูลผู้มีส่วนร่วม ผลที่ได้ และการนำผลไปปรับปรุงการดำเนินงาน", en: "FY 2026 participation outcomes: topics, participants, results and follow-up actions" },
    ],
  },
  o20: {
    title: { th: "การขับเคลื่อนนโยบาย No Gift Policy", en: "No Gift Policy implementation" },
    requirements: [
      { th: "ประกาศเจตนารมณ์ No Gift Policy ปี 2569 ลงนามโดยผู้บริหารสูงสุด อย่างน้อย 2 ภาษา (ไทย + อังกฤษ)", en: "FY 2026 No Gift Policy declaration signed by the head, in at least 2 languages" },
      { th: "ผลการขับเคลื่อน/เสริมสร้างความรู้ ปี 2569 และรายงานผลปี 2568 (ประกาศเจตนารมณ์ ผลปลุกจิตสำนึก รายงานการรับของขวัญ ปัญหา/ข้อเสนอแนะ)", en: "FY 2026 implementation and FY 2025 report (declaration, awareness, gift registry, issues/recommendations)" },
    ],
  },
  o21: {
    title: { th: "การประเมินความเสี่ยงการทุจริต", en: "Corruption risk assessment" },
    requirements: [
      { th: "ประเมินอย่างน้อย 1 ด้านจาก 3 ด้าน: การอนุมัติ/อนุญาต การใช้อำนาจและตำแหน่งหน้าที่ การใช้จ่ายงบประมาณ", en: "Assess at least 1 of 3 areas: permits, exercise of power, budget spending" },
      { th: "ปี 2569 ระบุ: กระบวนการ/โครงการที่คัดเลือก ประเด็นความเสี่ยง เกณฑ์ประเมิน ระดับความรุนแรง และมาตรการควบคุม", en: "FY 2026 with: selected process, risk topics, criteria, severity level and controls" },
    ],
  },
  o22: {
    title: { th: "รายงานผลตามแผนบริหารจัดการความเสี่ยงการทุจริต", en: "Corruption risk management report" },
    requirements: [
      { th: "ปี 2568 ระบุ: ประเด็นความเสี่ยง ระดับความเสี่ยง วิธีการบริหารจัดการ และผลการดำเนินการ", en: "FY 2025 with: risk topics, risk level, management approach and outcomes" },
    ],
  },
  o23: {
    title: { th: "แผนปฏิบัติการป้องกันการทุจริต", en: "Anti-corruption action plan" },
    requirements: [
      { th: "แผนปี 2569 ระบุ: มาตรการ/โครงการ/กิจกรรม งบประมาณ และช่วงระยะเวลา ครอบคลุมทั้งปีงบประมาณ", en: "FY 2026 plan with: measures/projects, budgets and timelines across the full FY" },
    ],
  },
  o24: {
    title: { th: "รายงานผลการดำเนินการป้องกันการทุจริต", en: "Anti-corruption implementation report" },
    requirements: [
      { th: "ปี 2568 ระบุ: มาตรการ/โครงการ/กิจกรรม ผลดำเนินงาน ผลการใช้จ่ายงบประมาณ และช่วงระยะเวลา", en: "FY 2025 with: measures/projects, outcomes, budget spending and timelines" },
    ],
  },
  o25: {
    title: { th: "การนำผลการประเมิน ITA ไปสู่การพัฒนาองค์กร", en: "Using ITA results for development" },
    requirements: [
      { th: "การวิเคราะห์ผลการประเมิน ITA ปี 2568 ครอบคลุมทั้ง 10 ตัวชี้วัด", en: "Analysis of the FY 2025 ITA results covering all 10 indicators" },
      { th: "การนำผลไปปรับปรุง/พัฒนา: มาตรการ/โครงการ ผลวิเคราะห์ตัวชี้วัด ขั้นตอน/วิธีการ ช่วงเวลา และผู้รับผิดชอบ", en: "Follow-up measures with: actions, indicator analysis, steps, timeline and owner" },
    ],
  },
  o26: {
    title: { th: "รายงานผลการส่งเสริมคุณธรรมและความโปร่งใสภายในหน่วยงาน", en: "Integrity & transparency promotion report" },
    requirements: [
      { th: "ปี 2568 ระบุ: มาตรการ/โครงการ/กิจกรรม ขั้นตอน/วิธีการปฏิบัติ ช่วงเวลา ผู้รับผิดชอบ ผลดำเนินงาน (Output) และผลลัพธ์ (Outcome/Result)", en: "FY 2025 with: measures, steps, timeline, owner, outputs and outcomes" },
    ],
  },
};

/** Which manual components apply to each O-code (band-level mapping). */
const CODE_COMPONENT_MAP: Record<string, string[]> = {
  // Band 1 — basic organisation info (ข้อมูลพื้นฐาน)
  O1: ["o1"],
  O2: ["o2"],
  O3: ["o1"],
  O4: ["o5", "o6"],
  O5: ["o5"],
  O6: [],
  O7: ["o4"],
  O8: ["o6", "o7"],
  O9: ["o6"],
  // Band 2 — public participation
  O10: ["o19"],
  // Band 3 — procurement & assets
  O11: ["o11"],
  O12: ["o11"],
  O13: ["o11"],
  O14: ["o11"],
  O15: ["o11"],
  O16: ["o12"],
  O17: ["o11", "o12"],
  // Band 4 — human resources
  O18: ["o13", "o14"],
  O19: ["o13", "o14"],
  O20: ["o13"],
  O21: ["o13", "o14"],
  O22: ["o14"],
  // Band 5 — budget & finance
  O23: ["o6"],
  O24: ["o8"],
  // Band 6 — transparency & anti-corruption
  O25: ["o9"],
  O26: ["o22"],
  O27: ["o16"],
  O28: ["o23"],
  O29: ["o22"],
  O30: ["o23"],
  O31: ["o24"],
  O32: ["o21"],
  O33: ["o25"],
  // Band 7 — citizen services & e-Services
  O34: ["o17"],
  O35: ["o18"],
  O36: ["o16"],
  O37: ["o10", "o17"],
  O38: ["o10"],
  // Band 8 — ethics & ITA results
  O39: ["o17"],
  O40: ["o20"],
  O41: ["o15", "o25", "o26"],
};

const STATUS_ORDER: ItaComponentStatus[] = [
  "pending",
  "in_progress",
  "ready",
  "published",
];

/** Display order of component statuses (for selects / progression UI). */
export const ITA_COMPONENT_STATUS_ORDER: readonly ItaComponentStatus[] =
  STATUS_ORDER;

/**
 * The manual's องค์ประกอบด้านข้อมูล checklist for an indicator code: each
 * manual component that applies, with its requirement bullets
 * (สิ่งที่ต้องแสดง). Read-only reference for staff — what the manual requires
 * this indicator to publish.
 */
export function getItaManualChecklist(
  itaCode: string,
): { code: string; title: LocalizedText; requirements: LocalizedText[] }[] {
  const normalized = itaCode.trim().toUpperCase();
  const result: {
    code: string;
    title: LocalizedText;
    requirements: LocalizedText[];
  }[] = [];
  for (const manualCode of CODE_COMPONENT_MAP[normalized] ?? []) {
    const component = MANUAL_COMPONENTS[manualCode];
    if (!component) continue;
    result.push({
      code: manualCode,
      title: component.title,
      requirements: component.requirements,
    });
  }
  return result;
}

/**
 * The editable องค์ประกอบด้านข้อมูล checklist for an indicator code: the
 * topic's own title plus the manual components that apply to it. Returns
 * fresh copies so callers can edit them without mutating shared state.
 */
export function getItaComponentsTemplate(
  itaCode: string,
  topicTitle: LocalizedText,
): ItaDataComponent[] {
  const normalized = itaCode.trim().toUpperCase();
  const components: ItaDataComponent[] = [
    {
      code: `${normalized.toLowerCase()}-topic`,
      title: topicTitle,
      status: "pending",
      fileUrls: [],
    },
  ];
  for (const manualCode of CODE_COMPONENT_MAP[normalized] ?? []) {
    const component = MANUAL_COMPONENTS[manualCode];
    if (!component) continue;
    components.push({
      code: manualCode,
      title: component.title,
      status: "pending",
      fileUrls: [],
    });
  }
  return components;
}
