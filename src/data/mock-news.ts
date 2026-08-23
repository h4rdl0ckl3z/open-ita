/**
 * OpenITA — Mock News Feed (hand-authored + auto-generated ITA disclosure posts).
 * ⚠️ Do NOT import this file directly into UI components or pages.
 * Always go through `src/lib/data-service.ts`.
 */

import type { NewsItem } from "@/types/open-ita";
import { getItaComponentsTemplate } from "@/lib/ita-data-components";
import { mockDocuments } from "./mock-documents";
import { mockIndicators } from "./mock-indicators";

const baseMockNews: NewsItem[] = [
  {
    id: "news-01",
    itaId: "O33",
    title: {
      th: "ผลการประเมิน ITA ประจำปี 2569 : อบต. ทุ่งสุข ผ่านเกณฑ์ระดับ AA",
      en: "ITA 2026 Assessment: Thung Suk TSAO achieves an AA rating",
    },
    excerpt: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข ได้รับผลการประเมินคุณธรรมและความโปร่งใสของหน่วยงานภาครัฐ ประจำปีงบประมาณ พ.ศ. 2569 อยู่ในระดับ AA คะแนน 86.40 จาก 100 คะแนน",
      en: "Thung Suk Subdistrict Administrative Organization received an AA rating (86.40 out of 100) in the 2026 fiscal-year Integrity and Transparency Assessment.",
    },
    body: {
      th: "สำนักงานคณะกรรมการป้องกันและปราบปรามการทุจริตแห่งชาติ (ป.ป.ช.) ได้ประกาศผลการประเมินคุณธรรมและความโปร่งใสของหน่วยงานภาครัฐ (ITA) ประจำปีงบประมาณ พ.ศ. 2569 โดยองค์การบริหารส่วนตำบลทุ่งสุข ได้รับผลการประเมินอยู่ในระดับ AA ด้วยคะแนนรวม 86.40 จาก 100 คะแนน\n\nนายกองค์การบริหารส่วนตำบลทุ่งสุข กล่าวว่า ผลการประเมินครั้งนี้สะท้อนความมุ่งมั่นของบุคลากรทุกคนในการเปิดเผยข้อมูลข่าวสารอย่างโปร่งใส และยืนยันว่าจะยังคงพัฒนาการให้บริการและความโปร่งใสขององค์กรอย่างต่อเนื่องต่อไป",
      en: "The Office of the NACC has announced the results of the Integrity and Transparency Assessment (ITA) for fiscal year 2026. Thung Suk Subdistrict Administrative Organization achieved an AA rating with a total score of 86.40 out of 100.\n\nThe Mayor of Thung Suk TSAO said the result reflects the dedication of all staff to transparent disclosure of public information, and confirmed the organization will continue to develop its services and transparency.",
    },
    category: { th: "ประกาศ", en: "Announcement" },
    publishDate: "2026-07-28",
    content: {
      th: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "อบต. ทุ่งสุข เผยแพร่ผลการประเมิน ITA 2569 และเอกสารประกอบตามองค์ประกอบด้านข้อมูลของตัวชี้วัด O33 ตามคู่มือการประเมิน",
              },
            ],
          },
        ],
      },
      en: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Thung Suk TSAO publishes its FY 2026 ITA results and the supporting documents for indicator O33's data components, per the assessment manual.",
              },
            ],
          },
        ],
      },
      components: [
        {
          code: "o33-topic",
          title: {
            th: "ผลการประเมิน ITA ปี 2569",
            en: "ITA 2026 assessment results",
          },
          status: "published",
          fileUrls: [
            "https://example.com/ita/2026/o33-results.pdf",
            "https://example.com/ita/2026/scorecard.csv",
          ],
          notes: {
            th: "ประกาศผลการประเมินระดับ AA คะแนน 86.40 จาก 100",
            en: "AA rating, 86.40 out of 100",
          },
        },
        {
          code: "o25",
          title: {
            th: "การนำผลการประเมิน ITA ไปสู่การพัฒนาองค์กร",
            en: "Using ITA results for development",
          },
          status: "published",
          fileUrls: ["https://example.com/ita/2026/o33-improvement-plan.pdf"],
        },
        {
          code: "o26",
          title: {
            th: "รายงานผลการส่งเสริมคุณธรรมและความโปร่งใสภายในหน่วยงาน",
            en: "Integrity & transparency promotion report",
          },
          status: "in_progress",
          fileUrls: [],
        },
      ],
    },
  },
  {
    id: "news-02",
    title: {
      th: "เปิดรับฟังความคิดเห็นแผนพัฒนาท้องถิ่น 5 ปี (พ.ศ. 2570–2574)",
      en: "Public hearing: 5-year Local Development Plan (2027–2031)",
    },
    excerpt: {
      th: "ขอเชิญประชาชนร่วมแสดงความคิดเห็นต่อร่างแผนพัฒนาท้องถิ่นฉบับใหม่ ผ่านช่องทางออนไลน์หรือ ณ สำนักงาน อบต. ทุ่งสุข ภายในวันที่ 30 สิงหาคม 2569",
      en: "Residents are invited to share feedback on the draft Local Development Plan online or at the TSAO office until 30 August 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข ขอเชิญชวนประชาชนและผู้มีส่วนได้ส่วนเสียร่วมแสดงความคิดเห็นต่อร่างแผนพัฒนาท้องถิ่น 5 ปี (พ.ศ. 2570–2574) เพื่อให้แผนพัฒนาท้องถิ่นตอบสนองความต้องการของประชาชนอย่างแท้จริง\n\nประชาชนสามารถแสดงความคิดเห็นได้ทางเว็บไซต์องค์กร ช่องทางออนไลน์ หรือยื่นด้วยตนเอง ณ สำนักงาน อบต. ทุ่งสุข ได้จนถึงวันที่ 30 สิงหาคม 2569 ภายในเวลาราชการ",
      en: "Thung Suk TSAO invites residents and stakeholders to share their views on the draft 5-year Local Development Plan (2027–2031), so the plan genuinely responds to the needs of the people.\n\nFeedback can be submitted via the organization website, online channels, or in person at the TSAO office until 30 August 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-07-15",
  },
  {
    id: "news-03",
    itaId: "O16",
    title: {
      th: "ประกาศผลผู้ชนะการเสนอราคาโครงการปรับปรุงถนนสายทุ่งสุข 3",
      en: "Contract award announced: Thung Suk Road 3 improvement project",
    },
    excerpt: {
      th: "คณะกรรมการพิจารณาผลการประกวดราคาโครงการปรับปรุงถนนสายทุ่งสุข 3 ประกาศผู้ชนะการเสนอราคาเรียบร้อยแล้ว ตามประกาศเลขที่ 12/2569",
      en: "The bid evaluation committee has announced the winning bidder for the Thung Suk Road 3 improvement project, per notice No. 12/2026.",
    },
    body: {
      th: "คณะกรรมการพิจารณาผลการประกวดราคาโครงการปรับปรุงถนนสายทุ่งสุข 3 ได้พิจารณาเอกสารข้อเสนอของผู้ยื่นเสนอราคาทั้งหมดอย่างละเอียดและโปร่งใสแล้ว จึงประกาศผู้ชนะการเสนอราคาตามประกาศเลขที่ 12/2569\n\nรายละเอียดของผู้ชนะการเสนอราคาและราคาที่ชนะการประมูล เปิดเผยไว้ในหน้าข้อมูลการจัดซื้อจัดจ้างของเว็บไซต์ เพื่อให้ประชาชนสามารถตรวจสอบได้ตามหลักธรรมาภิบาล",
      en: "The bid evaluation committee has thoroughly and transparently reviewed all proposals for the Thung Suk Road 3 improvement project, and has announced the winning bidder per notice No. 12/2026.\n\nDetails of the winning bidder and the awarded price are published on the procurement documents page of this website, in line with good governance principles.",
    },
    category: { th: "จัดซื้อจัดจ้าง", en: "Procurement" },
    publishDate: "2026-07-08",
    content: {
      th: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "ประกาศผลผู้ชนะการเสนอราคาโครงการปรับปรุงถนนสายทุ่งสุข 3 พร้อมสรุปผลการจัดซื้อจัดจ้างตามองค์ประกอบด้านข้อมูลของตัวชี้วัด O16",
              },
            ],
          },
        ],
      },
      en: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Contract award for the Thung Suk Road 3 improvement project, with procurement results per indicator O16's data components.",
              },
            ],
          },
        ],
      },
      components: [
        {
          code: "o16-topic",
          title: {
            th: "รายงานสรุปผลการจัดซื้อจัดจ้างหรือการจัดหาพัสดุประจำปี",
            en: "Annual procurement results report",
          },
          status: "published",
          fileUrls: ["https://example.com/egp/2026/o16-annual-report.pdf"],
        },
        {
          code: "o12",
          title: {
            th: "สรุปผลการจัดซื้อจัดจ้างรายเดือน (สขร.1)",
            en: "Monthly procurement summary (สขร.1)",
          },
          status: "ready",
          fileUrls: [],
        },
      ],
    },
  },
  {
    id: "news-04",
    title: {
      th: "อบรมคุณธรรมและความโปร่งใสสำหรับบุคลากร ประจำปี 2569",
      en: "Ethics & transparency training for personnel, FY 2026",
    },
    excerpt: {
      th: "อบต. ทุ่งสุข จัดอบรมเสริมสร้างคุณธรรม จริยธรรม และความโปร่งใสให้แก่บุคลากรทุกส่วนราชการ เพื่อยกระดับการให้บริการประชาชน",
      en: "The TSAO hosted ethics, integrity and transparency training for all departments to raise the quality of public services.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดโครงการอบรมเสริมสร้างคุณธรรม จริยธรรม และความโปร่งใสให้แก่บุคลากรทุกส่วนราชการ เพื่อยกระดับมาตรฐานการปฏิบัติงานและสร้างวัฒนธรรมองค์กรที่ยึดมั่นในความซื่อสัตย์\n\nการอบรมครั้งนี้ครอบคลุมแนวปฏิบัติการป้องกันผลประโยชน์ทับซ้อน การให้บริการประชาชนตามหลักธรรมาภิบาล และการรายงานการทุจริตภายในองค์กร",
      en: "Thung Suk TSAO organized an ethics, integrity and transparency training program for staff across all departments, to raise work standards and build an organizational culture rooted in honesty.\n\nThe training covered conflict-of-interest prevention practices, good-governance public services, and internal corruption reporting procedures.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-06-22",
    media: {
      coverImage: "/images/event-training-1.svg",
      images: [
        "/images/event-training-1.svg",
        "/images/event-training-2.svg",
        "/images/event-training-3.svg",
      ],
    },
  },
  {
    id: "news-05",
    title: {
      th: "งานวันเด็กแห่งชาติ ประจำปี 2569",
      en: "National Children's Day 2026",
    },
    excerpt: {
      th: "ขอเชิญชวนผู้ปกครองและเด็ก ๆ ร่วมงานวันเด็กแห่งชาติ ณ ลานวัฒนธรรมกลางหมู่บ้าน พร้อมกิจกรรมและของขวัญมากมาย",
      en: "Families are invited to National Children's Day festivities at the central culture square, with activities and gifts for all.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข ได้จัดงานวันเด็กแห่งชาติ ประจำปี 2569 ณ ลานวัฒนธรรมกลางหมู่บ้าน เมื่อวันที่ 10 มกราคม 2569 โดยมีเด็ก เยาวชน และผู้ปกครองเข้าร่วมงานอย่างคับคั่ง\n\nภายในงานมีกิจกรรมส่งเสริมการเรียนรู้ การแสดงของเด็กและเยาวชน ของขวัญของรางวัล และอาหารเครื่องดื่มสำหรับผู้มาร่วมงานทุกคน ท่ามกลางบรรยากาศที่อบอุ่นและสนุกสนาน",
      en: "Thung Suk TSAO held National Children's Day 2026 at the central culture square on 10 January 2026, drawing a large turnout of children, youth and parents.\n\nThe event featured learning activities, performances by children and youth, gifts and prizes, and food and drinks for all attendees in a warm and joyful atmosphere.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-06-05",
    media: {
      coverImage: "/images/event-kids-1.svg",
      images: [
        "/images/event-kids-1.svg",
        "/images/event-kids-2.svg",
        "/images/event-kids-3.svg",
        "/images/event-kids-4.svg",
      ],
    },
  },
  // Job announcements (ประกาศรับสมัครงาน) — NewsItems under the
  // ประชาสัมพันธ์ category so they appear at /news?category=ประชาสัมพันธ์.
  // The homepage jobs panel derives from these via getJobOpenings(); keep
  // their job-*.pdf placeholders in public/downloads/ in sync.
  {
    id: "news-06",
    title: {
      th: "ประกาศรับสมัครงาน นักวิชาการเงินและบัญชีปฏิบัติการ",
      en: "Job announcement: Accountant (professional level)",
    },
    excerpt: {
      th: "กองคลัง ประกาศรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่งนักวิชาการเงินและบัญชีปฏิบัติการ ยื่นใบสมัครได้ถึงวันที่ 28 สิงหาคม 2569",
      en: "The Finance Division invites applications for a mission-based contract Accountant (professional level). Applications close 28 August 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่ง นักวิชาการเงินและบัญชีปฏิบัติการ สังกัดกองคลัง จำนวน 1 อัตรา\n\nผู้สมัครต้องสำเร็จการศึกษาระดับปริญญาตรี สาขาบัญชี การเงิน หรือสาขาที่เกี่ยวข้อง และมีคุณสมบัติทั่วไปตามมาตรา 51 แห่งพระราชบัญญัติระเบียบบริหารงานบุคคลส่วนท้องถิ่น พ.ศ. 2542\n\nผู้สนใจสามารถยื่นใบสมัครพร้อมเอกสารหลักฐานได้ที่สำนักงาน อบต. ทุ่งสุข หรือดาวน์โหลดใบสมัครและรายละเอียดเพิ่มเติมได้จากประกาศแนบท้ายข่าวนี้ ตั้งแต่บัดนี้จนถึงวันที่ 28 สิงหาคม 2569 ภายในเวลาราชการ",
      en: "Thung Suk Subdistrict Administrative Organization invites applications for one (1) mission-based contract position of Accountant (professional level), attached to the Finance Division.\n\nApplicants must hold a bachelor's degree in accounting, finance or a related field, and meet the general qualifications under Section 51 of the Local Personnel Administration Act B.E. 2542.\n\nInterested candidates may submit applications with supporting documents at the TSAO office, or download the application form and full details from the attached announcement, from now until 28 August 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-08-05",
    fileUrl: "/downloads/job-accountant.pdf",
    fileSize: "480 KB",
    jobMeta: {
      department: { th: "กองคลัง", en: "Finance Division" },
      type: { th: "พนักงานจ้างตามภารกิจ", en: "Mission-based contract employee" },
      deadline: "2026-08-28",
    },
  },
  {
    id: "news-07",
    title: {
      th: "ประกาศรับสมัครงาน นักจัดการงานทั่วไปปฏิบัติการ",
      en: "Job announcement: General administration officer",
    },
    excerpt: {
      th: "สำนักงานปลัด ประกาศรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่งนักจัดการงานทั่วไปปฏิบัติการ ยื่นใบสมัครได้ถึงวันที่ 28 สิงหาคม 2569",
      en: "The Office of the Permanent Secretary invites applications for a mission-based contract General Administration Officer. Applications close 28 August 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่ง นักจัดการงานทั่วไปปฏิบัติการ สังกัดสำนักงานปลัด จำนวน 1 อัตรา\n\nผู้สมัครต้องสำเร็จการศึกษาระดับปริญญาตรี สาขารัฐประศาสนศาสตร์ บริหารธุรกิจ หรือสาขาที่เกี่ยวข้อง และมีความรู้ความสามารถเหมาะสมกับตำแหน่ง\n\nผู้สนใจสามารถยื่นใบสมัครพร้อมเอกสารหลักฐานได้ที่สำนักงาน อบต. ทุ่งสุข หรือดาวน์โหลดใบสมัครและรายละเอียดเพิ่มเติมได้จากประกาศแนบท้ายข่าวนี้ ตั้งแต่บัดนี้จนถึงวันที่ 28 สิงหาคม 2569 ภายในเวลาราชการ",
      en: "Thung Suk Subdistrict Administrative Organization invites applications for one (1) mission-based contract position of General Administration Officer, attached to the Office of the Permanent Secretary.\n\nApplicants must hold a bachelor's degree in public administration, business administration or a related field, and be suitably qualified for the position.\n\nInterested candidates may submit applications with supporting documents at the TSAO office, or download the application form and full details from the attached announcement, from now until 28 August 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-08-06",
    fileUrl: "/downloads/job-general-affairs.pdf",
    fileSize: "510 KB",
    jobMeta: {
      department: { th: "สำนักงานปลัด", en: "Office of the Permanent Secretary" },
      type: { th: "พนักงานจ้างตามภารกิจ", en: "Mission-based contract employee" },
      deadline: "2026-08-28",
    },
  },
  {
    id: "news-08",
    title: {
      th: "ประกาศรับสมัครงาน พนักงานขับรถยนต์ (รถบรรทุกน้ำเอนกประสงค์)",
      en: "Job announcement: Vehicle driver (multipurpose water truck)",
    },
    excerpt: {
      th: "กองช่าง ประกาศรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างทั่วไป ตำแหน่งพนักงานขับรถยนต์ (รถบรรทุกน้ำเอนกประสงค์) ยื่นใบสมัครได้ถึงวันที่ 2 กันยายน 2569",
      en: "The Public Works Division invites applications for a general contract Vehicle Driver (multipurpose water truck). Applications close 2 September 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างทั่วไป ตำแหน่ง พนักงานขับรถยนต์ (รถบรรทุกน้ำเอนกประสงค์) สังกัดกองช่าง จำนวน 1 อัตรา\n\nผู้สมัครต้องมีอายุไม่ต่ำกว่า 18 ปีบริบูรณ์ มีใบอนุญาตขับขี่รถยนต์ประเภทที่ 2 ขึ้นไป และสามารถปฏิบัติงานนอกเวลาราชการได้ตามความจำเป็น\n\nผู้สนใจสามารถยื่นใบสมัครพร้อมเอกสารหลักฐานได้ที่สำนักงาน อบต. ทุ่งสุข หรือดาวน์โหลดใบสมัครและรายละเอียดเพิ่มเติมได้จากประกาศแนบท้ายข่าวนี้ ตั้งแต่บัดนี้จนถึงวันที่ 2 กันยายน 2569 ภายในเวลาราชการ",
      en: "Thung Suk Subdistrict Administrative Organization invites applications for one (1) general contract position of Vehicle Driver (multipurpose water truck), attached to the Public Works Division.\n\nApplicants must be at least 18 years of age, hold a driver's licence (type 2 or above), and be able to work outside office hours when required.\n\nInterested candidates may submit applications with supporting documents at the TSAO office, or download the application form and full details from the attached announcement, from now until 2 September 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-08-10",
    fileUrl: "/downloads/job-driver.pdf",
    fileSize: "390 KB",
    jobMeta: {
      department: { th: "กองช่าง", en: "Public Works Division" },
      type: { th: "พนักงานจ้างทั่วไป", en: "General contract employee" },
      deadline: "2026-09-02",
    },
  },
  {
    id: "news-09",
    title: {
      th: "ประกาศรับสมัครงาน นักวิชาการสาธารณสุขปฏิบัติการ",
      en: "Job announcement: Public health technical officer",
    },
    excerpt: {
      th: "กองสาธารณสุขและสิ่งแวดล้อม ประกาศรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่งนักวิชาการสาธารณสุขปฏิบัติการ ยื่นใบสมัครได้ถึงวันที่ 4 กันยายน 2569",
      en: "The Public Health & Environment Division invites applications for a mission-based contract Public Health Technical Officer. Applications close 4 September 2026.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข มีความประสงค์จะรับสมัครบุคคลเพื่อจัดจ้างเป็นพนักงานจ้างตามภารกิจ ตำแหน่ง นักวิชาการสาธารณสุขปฏิบัติการ สังกัดกองสาธารณสุขและสิ่งแวดล้อม จำนวน 1 อัตรา\n\nผู้สมัครต้องสำเร็จการศึกษาระดับปริญญาตรี สาขาสาธารณสุขศาสตร์ หรือสาขาที่เกี่ยวข้อง และมีคุณสมบัติเหมาะสมกับตำแหน่ง\n\nผู้สนใจสามารถยื่นใบสมัครพร้อมเอกสารหลักฐานได้ที่สำนักงาน อบต. ทุ่งสุข หรือดาวน์โหลดใบสมัครและรายละเอียดเพิ่มเติมได้จากประกาศแนบท้ายข่าวนี้ ตั้งแต่บัดนี้จนถึงวันที่ 4 กันยายน 2569 ภายในเวลาราชการ",
      en: "Thung Suk Subdistrict Administrative Organization invites applications for one (1) mission-based contract position of Public Health Technical Officer, attached to the Public Health & Environment Division.\n\nApplicants must hold a bachelor's degree in public health or a related field, and be suitably qualified for the position.\n\nInterested candidates may submit applications with supporting documents at the TSAO office, or download the application form and full details from the attached announcement, from now until 4 September 2026 during office hours.",
    },
    category: { th: "ประชาสัมพันธ์", en: "Public notice" },
    publishDate: "2026-08-11",
    fileUrl: "/downloads/job-public-health.pdf",
    fileSize: "560 KB",
    jobMeta: {
      department: { th: "กองสาธารณสุขและสิ่งแวดล้อม", en: "Public Health & Environment Division" },
      type: { th: "พนักงานจ้างตามภารกิจ", en: "Mission-based contract employee" },
      deadline: "2026-09-04",
    },
  },
  // Event posts (หมวดกิจกรรม) with rich media — cover image, photo gallery,
  // embedded YouTube video and a self-hosted video. The images are the
  // generated placeholders in public/images/ (see
  // scripts/generate-event-placeholders.mjs).
  {
    id: "news-10",
    title: {
      th: "กีฬาสีสัมพันธ์ตำบลทุ่งสุข ประจำปี 2569 สร้างความสามัคคีในชุมชน",
      en: "Thung Suk inter-zone sports day 2026 brings the community together",
    },
    excerpt: {
      th: "อบต. ทุ่งสุข จัดการแข่งขันกีฬาสีสัมพันธ์ประจำปี 2569 โดยมีทีมจาก 4 โซนของตำบลเข้าร่วมชิงชัย พร้อมขบวนพาเหรดและกิจกรรมสันทนาการ",
      en: "The TSAO hosted the 2026 inter-zone sports day, with teams from all four zones competing, plus a parade and recreational activities.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดการแข่งขันกีฬาสีสัมพันธ์ประจำปี 2569 ณ สนามกีฬากลางตำบล โดยมีทีมนักกีฬาจาก 4 โซนของตำบลเข้าร่วมการแข่งขัน ประกอบด้วยกีฬาฟุตบอล วอลเลย์บอล ตะกร้อ และกีฬาพื้นบ้าน\n\nภายในงานมีการเดินขบวนพาเหรดของแต่ละสี การแสดงของเยาวชน และกิจกรรมสันทนาการ สร้างความสนุกสนานและความสามัคคีในหมู่ประชาชนชาวตำบลทุ่งสุข โดยทีมชนะเลิศได้รับถ้วยรางวัลจากนายก อบต. ทุ่งสุข",
      en: "Thung Suk TSAO hosted the 2026 inter-zone sports day at the central sports ground, with athlete teams from all four zones competing in football, volleyball, sepak takraw and traditional games.\n\nThe event featured colour parades, youth performances and recreational activities, bringing fun and unity to the residents of Thung Suk. The winning team received the trophy from the Mayor of Thung Suk TSAO.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-08-08",
    media: {
      coverImage: "/images/event-sports-1.svg",
      images: [
        "/images/event-sports-1.svg",
        "/images/event-sports-2.svg",
        "/images/event-sports-3.svg",
      ],
      youtubeId: "aqz-KE-bpKQ",
    },
  },
  {
    id: "news-11",
    title: {
      th: "อบต. ทุ่งสุข ร่วมใจปลูกป่าเฉลิมพระเกียรติและเก็บขยะริมคลอง",
      en: "Thung Suk TSAO volunteers plant trees and clean the canal banks",
    },
    excerpt: {
      th: "บุคลากร อบต. ทุ่งสุข พร้อมด้วยอาสาสมัครท้องถิ่น ร่วมกิจกรรมปลูกป่าเฉลิมพระเกียรติและเก็บขยะริมคลองสายทุ่งสุข เพื่อฟื้นฟูสิ่งแวดล้อม",
      en: "TSAO staff joined local volunteers to plant trees and collect waste along the Thung Suk canal as part of an environmental restoration drive.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดกิจกรรมโครงการอนุรักษ์ทรัพยากรธรรมชาติและสิ่งแวดล้อม ประจำปี 2569 โดยบุคลากรขององค์กรร่วมกับอาสาสมัครท้องถิ่น ปลูกต้นไม้กว่า 500 ต้น ตามแนวคลองสายทุ่งสุข\n\nพร้อมกันนี้ยังได้ร่วมกันเก็บขยะและวัชพืชบริเวณริมคลอง เพื่อฟื้นฟูสภาพแวดล้อมและแหล่งน้ำของชุมชนให้กลับมาสะอาดและอุดมสมบูรณ์อีกครั้ง",
      en: "Thung Suk TSAO organized the 2026 natural resources and environment conservation project. Staff and local volunteers planted more than 500 trees along the Thung Suk canal.\n\nThey also collected waste and weeds from the canal banks, restoring the community's waterways and environment to be clean and healthy again.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-08-12",
    media: {
      coverImage: "/images/event-env-1.svg",
      images: [
        "/images/event-env-1.svg",
        "/images/event-env-2.svg",
      ],
      // Demo placeholder — swap for a real self-hosted video file in
      // production (public/videos/…).
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    },
  },
  {
    id: "news-12",
    title: {
      th: "อบต. ทุ่งสุข จัดงานสืบสานประเพณีสงกรานต์ ประจำปี 2569",
      en: "Thung Suk TSAO hosts the 2026 Songkran tradition festival",
    },
    excerpt: {
      th: "สรงน้ำพระ รดน้ำดำหัวผู้สูงอายุ ขบวนแห่นางสงกรานต์ และกิจกรรมสาดน้ำอย่างสนุกสนาน ณ ลานวัฒนธรรมกลางหมู่บ้าน",
      en: "Bathing the Buddha, paying respects to elders, a Nang Songkran procession and lively water-splashing at the central culture square.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดงานสืบสานประเพณีสงกรานต์ ประจำปี 2569 ณ ลานวัฒนธรรมกลางหมู่บ้าน โดยเริ่มด้วยพิธีสรงน้ำพระและรดน้ำดำหัวผู้สูงอายุ เพื่อความเป็นสิริมงคลและสืบสานวัฒนธรรมอันดีงามของท้องถิ่น\n\nภายในงานมีขบวนแห่นางสงกรานต์ การแสดงของชุมชน และกิจกรรมสาดน้ำอย่างสนุกสนานสำหรับทุกเพศทุกวัย โดยได้อำนวยความสะดวกด้านรถบริการน้ำและมาตรการรักษาความปลอดภัยตลอดงาน",
      en: "Thung Suk TSAO organized the 2026 Songkran tradition festival at the central culture square, beginning with a Buddha-bathing ceremony and paying respects to elders, preserving the community's cultural heritage.\n\nThe event featured a Nang Songkran procession, community performances and joyful water-splashing for all ages, with water trucks and safety measures in place throughout.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-04-15",
    media: {
      coverImage: "/images/event-festival-1.svg",
      images: [
        "/images/event-festival-1.svg",
        "/images/event-festival-2.svg",
        "/images/event-festival-3.svg",
      ],
    },
  },
  {
    id: "news-13",
    title: {
      th: "โครงการฝึกอาชีพเสริมรายได้ชุมชน อบรมงานฝีมือจากผ้าทอ",
      en: "Community income training: handwoven textile craft workshop",
    },
    excerpt: {
      th: "กลุ่มสตรีและผู้สนใจในพื้นที่ร่วมอบรมการทอผ้าและแปรรูปผลิตภัณฑ์จากผ้า เพื่อเสริมรายได้ครัวเรือนและสร้างอาชีพที่ยั่งยืน",
      en: "Local women's groups and residents joined a weaving and textile-product workshop to boost household income and build sustainable livelihoods.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข ร่วมกับศูนย์การเรียนรู้ชุมชน จัดโครงการฝึกอาชีพเสริมรายได้ โดยอบรมการทอผ้าพื้นเมืองและการแปรรูปผลิตภัณฑ์จากผ้า อาทิ กระเป๋า ผ้าคลุมไหล่ และของใช้ในครัวเรือน\n\nผู้เข้าร่วมอบรมจำนวน 40 คน ได้ฝึกปฏิบัติจริงกับวิทยากรผู้ชำนาญ พร้อมรับความรู้ด้านการตลาดและการจำหน่ายออนไลน์ เพื่อต่อยอดเป็นอาชีพเสริมที่สร้างรายได้อย่างยั่งยืน",
      en: "Thung Suk TSAO, together with the community learning centre, organized an income-training project teaching traditional weaving and textile products such as bags, shawls and household items.\n\nForty participants practised hands-on with expert trainers and learned marketing and online-selling skills to grow the craft into a sustainable side income.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-05-20",
    media: {
      coverImage: "/images/event-craft-1.svg",
      images: [
        "/images/event-craft-1.svg",
        "/images/event-craft-2.svg",
        "/images/event-craft-3.svg",
      ],
      // Demo placeholder — swap for the actual training video in production.
      youtubeId: "M7lc1UVf-VE",
    },
  },
  {
    id: "news-14",
    title: {
      th: "ประชุมประชาคมหมู่บ้าน รับฟังข้อเสนอโครงการพัฒนาประจำปี",
      en: "Village community meeting: public hearing on annual development projects",
    },
    excerpt: {
      th: "ชาวบ้านร่วมประชุมประชาคมเพื่อเสนอและคัดเลือกลำดับความสำคัญของโครงการพัฒนาหมู่บ้าน สำหรับปีงบประมาณถัดไป",
      en: "Residents gathered to propose and prioritize village development projects for the coming fiscal year.",
    },
    body: {
      th: "องค์การบริหารส่วนตำบลทุ่งสุข จัดประชุมประชาคมหมู่บ้าน ประจำเดือนกรกฎาคม ณ ศาลาประชาคม เพื่อรับฟังความคิดเห็นและข้อเสนอโครงการพัฒนาจากประชาชนทุกหมู่บ้าน\n\nที่ประชุมร่วมกันพิจารณาและจัดลำดับความสำคัญของโครงการ อาทิ การปรับปรุงถนน ระบบประปาหมู่บ้าน และไฟฟ้าส่องสว่าง ก่อนนำเข้าสู่แผนพัฒนาท้องถิ่นอย่างโปร่งใสและมีส่วนร่วม",
      en: "Thung Suk TSAO held the July village community meeting at the pavilion to hear opinions and project proposals from residents of every village.\n\nThe meeting reviewed and prioritized projects such as road improvements, village water supply and street lighting, before transparently incorporating them into the local development plan with public participation.",
    },
    category: { th: "กิจกรรม", en: "Events" },
    publishDate: "2026-07-30",
    media: {
      coverImage: "/images/event-meeting-1.svg",
      images: [
        "/images/event-meeting-1.svg",
        "/images/event-meeting-2.svg",
        "/images/event-meeting-3.svg",
      ],
    },
  },
];

/**
 * ITA disclosure posts (docs/update/3.md — องค์ประกอบด้านข้อมูล) — one news
 * post per indicator O1–O41 carrying the manual's data-component checklist
 * (src/lib/ita-data-components.ts, from the ITA 2569 manual §6.5), every
 * component `published` and pointed at the indicator's evidence URL. This
 * models the minimum-components + matching-URL disclosure the OIT rules
 * require, so demo mode shows a fully-compliant set. O16/O33 keep their
 * hand-authored richer posts above (they already carry checklists); the
 * remaining codes are generated from the canonical templates so demo mode
 * and a seeded database render identically (seed/ita.ts inserts the same
 * `itaId` posts).
 */
function buildItaDisclosurePosts(): NewsItem[] {
  const handAuthored = new Set(["O16", "O33"]);
  return mockIndicators
    .filter((indicator) => !handAuthored.has(indicator.itaCode))
    .map((indicator) => {
      const code = indicator.itaCode;
      const doc = mockDocuments.find((item) => item.itaCode === code);
      const url = doc?.documentUrl ?? "";
      const components = getItaComponentsTemplate(code, indicator.title).map(
        (component) => ({
          ...component,
          status: "published" as const,
          // Evidence URL — the indicator's disclosure PDF (matches the
          // component the manual assigns to this code, per 3.md).
          fileUrls: url ? [url] : [],
        }),
      );
      const th =
        `อบต. ทุ่งสุข เผยแพร่เอกสารหลักฐานตามองค์ประกอบด้านข้อมูลของตัวชี้วัด ${code} ` +
        "ตามคู่มือการประเมิน ITA ประจำปีงบประมาณ พ.ศ. 2569";
      const en =
        `Thung Suk TSAO publishes the evidence for indicator ${code}'s data ` +
        "components, per the ITA FY 2026 assessment manual.";
      return {
        id: `post-${code.toLowerCase()}`,
        itaId: code,
        title: indicator.title,
        excerpt: { th, en },
        body: { th, en },
        category: { th: "ประกาศ", en: "Announcement" },
        publishDate: doc?.publishDate ?? "2026-06-30",
        content: {
          th: {
            type: "doc",
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: th }],
              },
            ],
          },
          en: {
            type: "doc",
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: en }],
              },
            ],
          },
          components,
        },
      };
    });
}

/**
 * Public procurement (e-GP) announcements — shown in the homepage Main
 * Content band alongside job openings (Gov Web 3.0 homepage architecture).

/**
 * The full mock news feed — the hand-authored posts above (`baseMockNews`)
 * plus one generated ITA disclosure post per indicator (O1–O41). Declared
 * here, after `mockIndicators`/`mockDocuments`, because the builder reads
 * them at module load (a `const` is in the temporal dead zone before its
 * declaration — the spread can't run inside the literal above).
 */
export const mockNews: NewsItem[] = [
  ...baseMockNews,
  ...buildItaDisclosurePosts(),
];
