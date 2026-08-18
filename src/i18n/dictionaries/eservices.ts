/**
 * OpenITA — e-Services dictionary (separated module).
 *
 * The e-service UI strings — public `/eservices` pages plus the admin
 * sections `eserviceEditor`, `basicEServiceSubmissions` and `eserviceStats`
 * — live here instead of the monolithic `th.json` / `en.json`, so the
 * e-service feature keeps its copy with the feature. The loader
 * (`src/i18n/request.ts`) deep-merges these slices over the base dictionary,
 * and `Dictionary` (dictionaries/index.ts) is the base type intersected with
 * `EServicesDictionary`.
 */
export interface EServicesDictionary {
  eservices: {
    eyebrow: string;
    title: string;
    subtitle: string;
    details: string;
    access: string;
    manual: string;
    viewAll: string;
    back: string;
    related: string;
    notFoundTitle: string;
    notFoundHint: string;
    count: string;
    status: {
      online: string;
      inperson: string;
      hybrid: string;
      pending: string;
      in_review: string;
      approved: string;
      rejected: string;
    };
    audience: string;
    fees: string;
    processing: string;
    prerequisites: string;
    documents: string;
    steps: string;
    manualTitle: string;
    manualBadge: string;
    mServiceName: string;
    mProcessSteps: string;
    mDuration: string;
    mChannels: string;
    mFeeInfo: string;
    mRequiredDocuments: string;
    about: string;
    contact: string;
    contactHint: string;
    sso: string;
    ssoNote: string;
    ssoClose: string;
    citizen: {
      title: string;
      desc: string;
    };
    business: {
      title: string;
      desc: string;
    };
    tracking: {
      title: string;
      desc: string;
    };
    applyEyebrow: string;
    applyTitle: string;
    applySubtitle: string;
    applyCta: string;
    trackCta: string;
    myCta: string;
    myTitle: string;
    mySubtitle: string;
    myEmailPlaceholder: string;
    myLookup: string;
    myBusy: string;
    myInvalid: string;
    myEmpty: string;
    myError: string;
    myCount: string;
    myCurrentStepLabel: string;
    myTrackLink: string;
    trackTitle: string;
    trackSubtitle: string;
    trackPlaceholder: string;
    trackSubmit: string;
    trackNotFound: string;
    trackCodeLabel: string;
    trackServiceLabel: string;
    trackApplicantLabel: string;
    trackSubmittedLabel: string;
    trackAdminResponseLabel: string;
    trackTimelineLabel: string;
    trackAuditLabel: string;
    statusPending: string;
    statusInReview: string;
    statusApproved: string;
    statusRejected: string;
    stepStatus: {
      pending: string;
      approved: string;
      rejected: string;
      skipped: string;
    };
    formApplicant: string;
    formApplicantName: string;
    formApplicantPhone: string;
    formApplicantEmail: string;
    formEmailVerified: string;
    formGoogleConnect: string;
    formGoogleConnected: string;
    formLineConnect: string;
    formLineConnected: string;
    formOauthDisconnect: string;
    formOauthError: string;
    formOauthHint: string;
    formSubmit: string;
    formSubmitting: string;
    formSuccessTitle: string;
    formSuccessBody: string;
    formSuccessTrack: string;
    formRequired: string;
    formEmailInvalid: string;
    formError: string;
    requiredHint: string;
    preview: {
      eyebrow: string;
      title: string;
      subtitle: string;
    };
    top: {
      title: string;
      subtitle: string;
    };
  };
  admin: {
    eserviceEditor: {
      title: string;
      subtitle: string;
      listTitle: string;
      listEmpty: string;
      newService: string;
      editService: string;
      back: string;
      slugLabel: string;
      slugHint: string;
      codeLabel: string;
      codePlaceholder: string;
      iconLabel: string;
      iconHint: string;
      categoryLabel: string;
      statusLabel: string;
      sortOrderLabel: string;
      linksLabel: string;
      serviceUrlLabel: string;
      serviceUrlPlaceholder: string;
      manualUrlLabel: string;
      urlGroupRoutes: string;
      urlGroupPages: string;
      urlGroupDynamic: string;
      urlEmpty: string;
      openLabel: string;
      titleLabel: string;
      thLabel: string;
      enLabel: string;
      shortDescLabel: string;
      descriptionLabel: string;
      audienceLabel: string;
      feesLabel: string;
      processingTimeLabel: string;
      prerequisitesLabel: string;
      addPrerequisite: string;
      documentsLabel: string;
      addDocument: string;
      stepsLabel: string;
      addStep: string;
      stepTitleLabel: string;
      stepDescLabel: string;
      manualDetailLabel: string;
      manualDetailHint: string;
      manualServiceNameLabel: string;
      manualProcessStepsLabel: string;
      manualDurationLabel: string;
      manualChannelsLabel: string;
      manualFeeInfoLabel: string;
      manualRequiredDocumentsLabel: string;
      addManualStep: string;
      addManualChannel: string;
      addManualDocument: string;
      manualSyncHint: string;
      thaIdLabel: string;
      activeLabel: string;
      inactiveLabel: string;
      saveLabel: string;
      savingLabel: string;
      savedLabel: string;
      saveErrorLabel: string;
      notFoundTitle: string;
      categories: {
        citizen: string;
        business: string;
        tracking: string;
      };
      statuses: {
        online: string;
        inperson: string;
        hybrid: string;
      };
      icons: {
        receipt: string;
        trash: string;
        heart: string;
        megaphone: string;
        briefcase: string;
        building: string;
        search: string;
        "credit-card": string;
        book: string;
      };
      active: string;
      inactive: string;
      edit: string;
      submissionsLink: string;
    };
    basicEServiceSubmissions: {
      title: string;
      subtitle: string;
      back: string;
      empty: string;
      viewDetail: string;
      exportCsv: string;
      exportPdf: string;
      exportPdfOne: string;
      exportHint: string;
      trackingCol: string;
      serviceCodeCol: string;
      serviceCol: string;
      applicantCol: string;
      phoneCol: string;
      statusCol: string;
      emailCheckCol: string;
      emailDeliveryCol: string;
      lineDeliveryCol: string;
      submittedCol: string;
      completedCol: string;
      adminResponseCol: string;
      dataCol: string;
      statuses: {
        pending: string;
        in_review: string;
        approved: string;
        rejected: string;
      };
      stepStatuses: {
        pending: string;
        approved: string;
        rejected: string;
        skipped: string;
      };
      noSteps: string;
      stepsLabel: string;
      approverLabel: string;
      assignedRoleLabel: string;
      roleLabels: {
        officer: string;
        director: string;
        itaCoordinator: string;
        superAdmin: string;
      };
      signatureLabel: string;
      decidedAtLabel: string;
      noPendingAction: string;
      certTitle: string;
      certIssuedLabel: string;
      certSignerLabel: string;
      certStepLabel: string;
      certHashLabel: string;
      certPrint: string;
      certNote: string;
      certNotSigned: string;
      remarksPlaceholder: string;
      approve: string;
      reject: string;
      actionFailed: string;
      batchApprove: string;
      batchApproveHint: string;
      batchBusy: string;
      batchDone: string;
      emailsLabel: string;
      emailRecipient: string;
      emailSubject: string;
      emailSentAt: string;
      emailStatuses: {
        sent: string;
        skipped: string;
        failed: string;
      };
      emailPreview: string;
      emailEmpty: string;
      emailLabel: string;
      lineLabel: string;
      lineIdLabel: string;
      lineRecipient: string;
      lineMessage: string;
      lineEmpty: string;
      emailCheckLabel: string;
      emailCheckStatuses: {
        ok: string;
        invalid: string;
        no_mx: string;
        unknown: string;
      };
      attachmentsLabel: string;
      noAttachments: string;
      submittedAtLabel: string;
      completedAtLabel: string;
      auditLabel: string;
      auditEmpty: string;
      actorCol: string;
      ipCol: string;
      detailCol: string;
      auditActions: {
        submit: string;
        approve: string;
        reject: string;
        emailSent: string;
      };
      dashboard: {
        title: string;
        subtitle: string;
        myTasks: string;
        allRoles: string;
        empty: string;
        pendingStepCol: string;
        assignedRoleCol: string;
        awaitingSince: string;
      };
    };
    eserviceStats: {
      title: string;
      subtitle: string;
      yearLabel: string;
      monthView: string;
      quarterView: string;
      thisMonth: string;
      thisQuarter: string;
      yearTotal: string;
      activeServices: string;
      serviceCol: string;
      codeCol: string;
      totalCol: string;
      manualHint: string;
      quarters: {
        q1: string;
        q2: string;
        q3: string;
        q4: string;
      };
      months: {
        jan: string;
        feb: string;
        mar: string;
        apr: string;
        may: string;
        jun: string;
        jul: string;
        aug: string;
        sep: string;
        oct: string;
        nov: string;
        dec: string;
      };
      note: string;
      empty: string;
      noData: string;
      accessLabel: string;
      manualLabel: string;
      inactiveLabel: string;
    };
  };
}

export const eservicesTh: EServicesDictionary = {
  eservices: {
    eyebrow: "e-Service",
    title: "บริการออนไลน์เพื่อทุกคน",
    subtitle: "ชำระภาษี ลงทะเบียนสวัสดิการ ขอใบอนุญาต และติดตามสถานะคำขอ ได้จากที่บ้านหรือที่ทำงาน",
    details: "ดูรายละเอียด",
    access: "เข้าสู่ระบบ",
    manual: "คู่มือการใช้งาน",
    viewAll: "ดูบริการทั้งหมด",
    back: "ย้อนกลับไปยังรายการบริการ",
    related: "บริการที่เกี่ยวข้อง",
    notFoundTitle: "ไม่พบบริการ",
    notFoundHint: "ไม่พบบริการที่คุณกำลังค้นหา",
    count: "บริการ",
    status: {
      online: "ออนไลน์ 100%",
      inperson: "ต้องดำเนินการด้วยตนเอง",
      hybrid: "ออนไลน์ + ตรวจ ณ สถานที่",
      pending: "รอดำเนินการ",
      in_review: "กำลังพิจารณา",
      approved: "อนุมัติแล้ว",
      rejected: "ไม่อนุมัติ",
    },
    audience: "สำหรับ",
    fees: "ค่าธรรมเนียม",
    processing: "ระยะเวลาดำเนินการ",
    prerequisites: "สิ่งที่ต้องเตรียม",
    documents: "เอกสารที่ต้องใช้",
    steps: "ขั้นตอนการสมัคร",
    manualTitle: "คู่มือประชาชน",
    manualBadge: "ครบ 6 องค์ประกอบ (ITA O28)",
    mServiceName: "ชื่องาน",
    mProcessSteps: "วิธีการ/ขั้นตอนการขอรับบริการ",
    mDuration: "ระยะเวลาที่ใช้ในการขอรับบริการ",
    mChannels: "ช่องทางให้บริการ / ส่วนงานที่รับผิดชอบ",
    mFeeInfo: "ค่าธรรมเนียม",
    mRequiredDocuments: "รายการเอกสารหลักฐาน",
    about: "เกี่ยวกับบริการนี้",
    contact: "ติดต่อเจ้าหน้าที่",
    contactHint: "มีข้อสงสัย? โทรติดต่อเราในเวลาราชการ (จันทร์–ศุกร์ 08.30–16.30 น.)",
    sso: "เข้าสู่ระบบด้วย ThaID",
    ssoNote: "ตัวอย่างสาธิต: การยืนยันตัวตนด้วยบัญชี ThaID (บัตรประชาชนดิจิทัล) จะเปิดใช้งานพร้อมระบบ e-Service ฉบับเต็ม",
    ssoClose: "ปิดข้อความ",
    citizen: {
      title: "บริการสำหรับประชาชน",
      desc: "ชำระภาษี ค่าธรรมเนียมขยะ ลงทะเบียนสวัสดิการ และแจ้งเรื่องร้องเรียนทั่วไป",
    },
    business: {
      title: "บริการสำหรับภาคธุรกิจ",
      desc: "ใบอนุญาตประกอบกิจการและใบอนุญาตก่อสร้างสำหรับผู้ประกอบการในพื้นที่",
    },
    tracking: {
      title: "ติดตามและช่วยเหลือ",
      desc: "ติดตามสถานะคำขอ ชำระเงินออนไลน์ และดาวน์โหลดคู่มือบริการและอัตราค่าธรรมเนียม",
    },
    applyEyebrow: "ยื่นคำร้องออนไลน์",
    applyTitle: "ยื่นคำร้องออนไลน์โดยตรงจากเว็บไซต์",
    applySubtitle: "ยื่นเรื่องร้องเรียน ขอสวัสดิการ ขอข้อมูลข่าวสาร และจองคิว/สถานที่ ได้ทันที พร้อมรหัสติดตามสถานะ (Tracking Code)",
    applyCta: "ยื่นคำร้อง",
    trackCta: "ติดตามสถานะคำขอ",
    myCta: "คำร้องของฉัน",
    myTitle: "คำร้องของฉัน",
    mySubtitle: "กรอกอีเมลที่ใช้ยื่นคำร้อง เพื่อดูรายการคำร้องทั้งหมดและสถานะล่าสุด",
    myEmailPlaceholder: "อีเมลที่ใช้ยื่นคำร้อง",
    myLookup: "ดูคำร้องของฉัน",
    myBusy: "กำลังค้นหา…",
    myInvalid: "กรุณากรอกอีเมลให้ถูกต้อง",
    myEmpty: "ไม่พบคำร้องที่ยื่นด้วยอีเมลนี้",
    myError: "ค้นหาไม่สำเร็จ กรุณาลองอีกครั้ง",
    myCount: "พบ {count} รายการ",
    myCurrentStepLabel: "ขั้นตอนปัจจุบัน",
    myTrackLink: "ติดตามสถานะ",
    trackTitle: "ติดตามสถานะคำขอ",
    trackSubtitle: "กรอกรหัสติดตาม (Tracking Code) จากใบตอบรับ เพื่อตรวจสอบความคืบหน้าของคำร้อง",
    trackPlaceholder: "เช่น TRK-20260818-9A2F",
    trackSubmit: "ค้นหา",
    trackNotFound: "ไม่พบคำร้องที่ตรงกับรหัสนี้ กรุณาตรวจสอบรหัสอีกครั้ง",
    trackCodeLabel: "รหัสติดตาม",
    trackServiceLabel: "บริการ",
    trackApplicantLabel: "ผู้ยื่นคำร้อง",
    trackSubmittedLabel: "ยื่นเมื่อ",
    trackAdminResponseLabel: "ข้อความจากเจ้าหน้าที่",
    trackTimelineLabel: "ขั้นตอนการดำเนินการ",
    trackAuditLabel: "ประวัติการดำเนินการ",
    statusPending: "รอดำเนินการ",
    statusInReview: "กำลังพิจารณา",
    statusApproved: "อนุมัติแล้ว",
    statusRejected: "ไม่อนุมัติ",
    stepStatus: {
      pending: "รอดำเนินการ",
      approved: "อนุมัติแล้ว",
      rejected: "ไม่อนุมัติ",
      skipped: "ข้าม",
    },
    formApplicant: "ข้อมูลผู้ยื่นคำร้อง",
    formApplicantName: "ชื่อ-นามสกุล",
    formApplicantPhone: "เบอร์โทรติดต่อ",
    formApplicantEmail: "อีเมล (ไม่บังคับ)",
    formEmailVerified: "อีเมลยืนยันแล้ว",
    formGoogleConnect: "เข้าสู่ระบบด้วย Google",
    formGoogleConnected: "เชื่อมต่อ Google แล้ว",
    formLineConnect: "เข้าสู่ระบบด้วย LINE",
    formLineConnected: "เชื่อมต่อ LINE แล้ว",
    formOauthDisconnect: "ตัดการเชื่อมต่อ",
    formOauthError: "ไม่สามารถยืนยันตัวตนผ่านระบบภายนอกได้ กรุณาลองอีกครั้ง",
    formOauthHint: "ยืนยันตัวตนเพื่อกรอกข้อมูลอัตโนมัติและรับการแจ้งเตือนผล",
    formSubmit: "ส่งคำร้อง",
    formSubmitting: "กำลังส่ง…",
    formSuccessTitle: "ส่งคำร้องเรียบร้อย",
    formSuccessBody: "บันทึกรหัสติดตามนี้ไว้เพื่อติดตามความคืบหน้าของคำร้อง",
    formSuccessTrack: "ติดตามสถานะคำร้อง",
    formRequired: "กรุณากรอกชื่อและเบอร์โทรติดต่อให้ครบ",
    formEmailInvalid: "รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง",
    formError: "ส่งคำร้องไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    requiredHint: "ช่องที่มีเครื่องหมาย * จำเป็นต้องกรอก",
    preview: {
      eyebrow: "e-Service",
      title: "ทำออนไลน์ ประหยัดเวลาเดินทาง",
      subtitle: "ชำระภาษีท้องถิ่น ลงทะเบียนสวัสดิการ ขอใบอนุญาต และติดตามคำขอ ได้จากโทรศัพท์ของคุณ",
    },
    top: {
      title: "บริการยอดนิยม",
      subtitle: "บริการที่ประชาชนใช้บ่อยที่สุด ใช้ได้จากทุกอุปกรณ์",
    },
  },
  admin: {
    eserviceEditor: {
      title: "จัดการ e-Services",
      subtitle: "เพิ่ม แก้ไข หรือปิดใช้งานบริการออนไลน์ — จัดการลิงก์เข้าสู่ระบบ (serviceUrl) คู่มือ (manualUrl) ไอคอน และข้อมูลสองภาษา ตาม e-services.md",
      listTitle: "รายการบริการ",
      listEmpty: "ยังไม่มีบริการ",
      newService: "เพิ่มบริการ",
      editService: "แก้ไขบริการ",
      back: "กลับไปยังรายการบริการ",
      slugLabel: "Slug (URL)",
      slugHint: "ตัวระบุบริการ เช่น tax-payment",
      codeLabel: "รหัสบริการ",
      codePlaceholder: "เช่น ES-01 หรือ O28",
      iconLabel: "ไอคอน",
      iconHint: "คีย์ไอคอน (receipt, building, search, …) — ถ้าไม่รู้จักจะใช้ค่าเริ่มต้น",
      categoryLabel: "หมวดหมู่",
      statusLabel: "สถานะช่องทาง",
      sortOrderLabel: "ลำดับ",
      linksLabel: "ลิงก์ (ITA O28)",
      serviceUrlLabel: "URL เข้าสู่ระบบ (serviceUrl)",
      serviceUrlPlaceholder: "https://…",
      manualUrlLabel: "URL คู่มือ (manualUrl)",
      urlGroupRoutes: "เส้นทางหลัก",
      urlGroupPages: "หน้าเว็บ (Tiptap)",
      urlGroupDynamic: "หน้าแบบ Builder (Craft.js)",
      urlEmpty: "ไม่พบหน้าที่ตรงกัน — พิมพ์ URL เองได้",
      openLabel: "เปิดลิงก์ในแท็บใหม่",
      titleLabel: "ชื่อบริการ",
      thLabel: "ไทย",
      enLabel: "English",
      shortDescLabel: "คำอธิบายสั้น",
      descriptionLabel: "คำอธิบายเต็ม",
      audienceLabel: "กลุ่มเป้าหมาย",
      feesLabel: "ค่าธรรมเนียม",
      processingTimeLabel: "ระยะเวลาดำเนินการ",
      prerequisitesLabel: "สิ่งที่ต้องเตรียม",
      addPrerequisite: "เพิ่มสิ่งที่ต้องเตรียม",
      documentsLabel: "เอกสารที่ต้องใช้",
      addDocument: "เพิ่มเอกสาร",
      stepsLabel: "ขั้นตอนการสมัคร",
      addStep: "เพิ่มขั้นตอน",
      stepTitleLabel: "ชื่อขั้นตอน",
      stepDescLabel: "รายละเอียดขั้นตอน",
      manualDetailLabel: "คู่มือประชาชน (ITA O28)",
      manualDetailHint: "ครบ 6 องค์ประกอบตามเกณฑ์ ITA O28 — ห้ามเว้นว่าง หากไม่ระบุ ระบบจะเติมข้อความชัดเจนเช่น \"ไม่มีค่าธรรมเนียมในการขอรับบริการ\" หรือ \"ไม่มีรายการเอกสารหลักฐาน\" ให้อัตโนมัติ",
      manualServiceNameLabel: "ชื่องาน",
      manualProcessStepsLabel: "วิธีการ/ขั้นตอนการขอรับบริการ",
      manualDurationLabel: "ระยะเวลาที่ใช้ในการขอรับบริการ",
      manualChannelsLabel: "ช่องทางให้บริการ / ส่วนงานที่รับผิดชอบ",
      manualFeeInfoLabel: "ค่าธรรมเนียม",
      manualRequiredDocumentsLabel: "รายการเอกสารหลักฐาน",
      addManualStep: "เพิ่มขั้นตอน",
      addManualChannel: "เพิ่มช่องทาง",
      addManualDocument: "เพิ่มเอกสาร",
      manualSyncHint: "ช่องที่เว้นไว้จะถูกเติมจากข้อมูลด้านบนโดยอัตโนมัติเมื่อบันทึก",
      thaIdLabel: "รองรับการยืนยันตัวตน ThaID",
      activeLabel: "แสดงบนเว็บไซต์ (เปิดใช้งาน)",
      inactiveLabel: "ปิดใช้งาน (ซ่อนจากหน้าเว็บ)",
      saveLabel: "บันทึกบริการ",
      savingLabel: "กำลังบันทึก…",
      savedLabel: "บันทึกเรียบร้อย",
      saveErrorLabel: "บันทึกไม่สำเร็จ",
      notFoundTitle: "ไม่พบบริการนี้",
      categories: {
        citizen: "บริการสำหรับประชาชน",
        business: "บริการสำหรับภาคธุรกิจ",
        tracking: "ติดตามและช่วยเหลือ",
      },
      statuses: {
        online: "ออนไลน์ 100%",
        inperson: "ต้องดำเนินการด้วยตนเอง",
        hybrid: "ออนไลน์ + ตรวจ ณ สถานที่",
      },
      icons: {
        receipt: "ใบเสร็จ (receipt)",
        trash: "ขยะ (trash)",
        heart: "สวัสดิการ (heart)",
        megaphone: "ประกาศ (megaphone)",
        briefcase: "ธุรกิจ (briefcase)",
        building: "อาคาร (building)",
        search: "ค้นหา (search)",
        "credit-card": "บัตรเครดิต (credit-card)",
        book: "คู่มือ (book)",
      },
      active: "เปิดใช้งาน",
      inactive: "ปิดใช้งาน",
      edit: "แก้ไข",
      submissionsLink: "คำร้องที่ยื่น (ตรวจ/อนุมัติ)",
    },
    basicEServiceSubmissions: {
      title: "คำร้องที่ยื่นผ่านเว็บ (Basic E-Services)",
      subtitle: "ตรวจรับ อนุมัติพร้อมลงนามดิจิทัล หรือไม่อนุมัติคำร้องที่ประชาชนยื่นผ่านหน้า /eservices/apply — บันทึก Audit Trail ครบทุกขั้นตอน",
      back: "กลับไปยังรายการ e-Services",
      empty: "ยังไม่มีคำร้อง",
      viewDetail: "ดูรายละเอียด",
      exportCsv: "ส่งออก CSV",
      exportPdf: "ส่งออก PDF",
      exportPdfOne: "ดาวน์โหลด PDF คำร้องนี้",
      exportHint: "ดาวน์โหลดข้อมูลคำร้องทั้งหมด (CSV/PDF) พร้อมสถานะการแจ้งผลทางอีเมล",
      trackingCol: "รหัสติดตาม",
      serviceCodeCol: "รหัสบริการ",
      serviceCol: "บริการ",
      applicantCol: "ผู้ยื่นคำร้อง",
      phoneCol: "โทรศัพท์",
      statusCol: "สถานะ",
      emailCheckCol: "การตรวจสอบอีเมล",
      emailDeliveryCol: "สถานะการส่งอีเมล",
      lineDeliveryCol: "สถานะ LINE",
      submittedCol: "ยื่นเมื่อ",
      completedCol: "เสร็จสิ้นเมื่อ",
      adminResponseCol: "คำตอบเจ้าหน้าที่",
      dataCol: "ข้อมูลคำร้อง",
      statuses: {
        pending: "รอดำเนินการ",
        in_review: "กำลังพิจารณา",
        approved: "อนุมัติแล้ว",
        rejected: "ไม่อนุมัติ",
      },
      stepStatuses: {
        pending: "รอดำเนินการ",
        approved: "อนุมัติแล้ว",
        rejected: "ไม่อนุมัติ",
        skipped: "ข้าม",
      },
      noSteps: "ไม่มีขั้นตอนอนุมัติ",
      stepsLabel: "ขั้นตอนการอนุมัติ",
      approverLabel: "ผู้อนุมัติ",
      assignedRoleLabel: "หน้าที่ที่มอบหมาย",
      roleLabels: {
        officer: "เจ้าหน้าที่ (officer)",
        director: "หัวหน้าฝ่าย (director)",
        itaCoordinator: "ผู้ประสานงาน ITA",
        superAdmin: "ผู้ดูแลระบบ",
      },
      signatureLabel: "ลายเซ็นดิจิทัล",
      decidedAtLabel: "ดำเนินการเมื่อ",
      noPendingAction: "ไม่มีขั้นตอนที่รอดำเนินการสำหรับคำร้องนี้",
      certTitle: "ใบรับรองลายเซ็นดิจิทัล",
      certIssuedLabel: "ออกให้ ณ",
      certSignerLabel: "ผู้ลงนาม",
      certStepLabel: "ขั้นตอน",
      certHashLabel: "ค่าแฮชลายเซ็น",
      certPrint: "พิมพ์ / บันทึกเป็น PDF",
      certNote: "ลายเซ็นดิจิทัลนี้ถูกบันทึกในระบบตาม พ.ร.บ. การปฏิบัติราชการทางอิเล็กทรอนิกส์ พ.ศ. 2565",
      certNotSigned: "ขั้นตอนนี้ยังไม่มีการลงนามดิจิทัล",
      remarksPlaceholder: "หมายเหตุ/คำสั่ง (ไม่บังคับ)",
      approve: "อนุมัติ + ลงนาม",
      reject: "ไม่อนุมัติ",
      actionFailed: "ดำเนินการไม่สำเร็จ กรุณาลองอีกครั้ง",
      batchApprove: "อนุมัติทั้งหมดที่รอดำเนินการ",
      batchApproveHint: "ลงนามและอนุมัติทุกขั้นตอนของคำร้องที่รอดำเนินการ/กำลังพิจารณา พร้อมส่งอีเมลแจ้งผลถึงผู้ยื่นคำร้อง",
      batchBusy: "กำลังอนุมัติ…",
      batchDone: "อนุมัติแล้ว {count} คำร้อง พร้อมส่งอีเมลแจ้งผล",
      emailsLabel: "อีเมลแจ้งผล",
      emailRecipient: "ถึง",
      emailSubject: "หัวข้อ",
      emailSentAt: "ส่งเมื่อ",
      emailStatuses: {
        sent: "ส่งสำเร็จ",
        skipped: "ข้าม (ไม่มีคีย์ Resend)",
        failed: "ส่งไม่สำเร็จ",
      },
      emailPreview: "แสดงตัวอย่างอีเมลที่ผู้ยื่นคำร้องได้รับ",
      emailEmpty: "ยังไม่มีการส่งอีเมลแจ้งผล",
      emailLabel: "อีเมล",
      lineLabel: "การแจ้งเตือน LINE (LINE OA)",
      lineIdLabel: "LINE ID",
      lineRecipient: "ถึง",
      lineMessage: "ข้อความ",
      lineEmpty: "ยังไม่มีการส่ง LINE แจ้งผล",
      emailCheckLabel: "การตรวจสอบอีเมล (ตอนยื่น)",
      emailCheckStatuses: {
        ok: "อีเมลถึงได้",
        invalid: "รูปแบบไม่ถูกต้อง",
        no_mx: "ไม่มีเมลเซิร์ฟเวอร์",
        unknown: "ตรวจสอบไม่ได้",
      },
      attachmentsLabel: "เอกสารแนบ",
      noAttachments: "ไม่มีเอกสารแนบ",
      submittedAtLabel: "ยื่นเมื่อ",
      completedAtLabel: "เสร็จสิ้นเมื่อ",
      auditLabel: "ประวัติการดำเนินการ (Audit Trail)",
      auditEmpty: "ยังไม่มีประวัติการดำเนินการ",
      actorCol: "ผู้ดำเนินการ",
      ipCol: "IP",
      detailCol: "รายละเอียด",
      auditActions: {
        submit: "ยื่นคำร้อง",
        approve: "อนุมัติ + ลงนาม",
        reject: "ไม่อนุมัติ",
        emailSent: "ส่งอีเมลแจ้งผล",
      },
      dashboard: {
        title: "งานของฉัน (e-Approval)",
        subtitle: "คำร้องที่รอการอนุมัติจากบทบาทของคุณ — อนุมัติพร้อมลงนามดิจิทัลได้ทันทีจากหน้านี้",
        myTasks: "งานที่รอฉัน {count} รายการ",
        allRoles: "ทุกบทบาท",
        empty: "ไม่มีงานที่รอดำเนินการสำหรับบทบาทของคุณ",
        pendingStepCol: "ขั้นตอนที่รออนุมัติ",
        assignedRoleCol: "หน้าที่ที่มอบหมาย",
        awaitingSince: "รอดำเนินการตั้งแต่",
      },
    },
    eserviceStats: {
      title: "สถิติผู้เข้าใช้ e-Service",
      subtitle: "จำนวนครั้งที่ประชาชนเปิดใช้บริการจริง (เข้าสู่ระบบ) และเปิดคู่มือการใช้งาน รายเดือน/รายไตรมาส — จัดทำแยกจากสถิติการเข้าชมเว็บตามข้อควรระวัง ITA §3.4",
      yearLabel: "ปี",
      monthView: "รายเดือน",
      quarterView: "รายไตรมาส",
      thisMonth: "เดือนนี้",
      thisQuarter: "ไตรมาสนี้",
      yearTotal: "รวมทั้งปี",
      activeServices: "บริการที่เปิดใช้งาน",
      serviceCol: "บริการ",
      codeCol: "รหัส",
      totalCol: "รวม",
      manualHint: "เปิดคู่มือ (manual)",
      quarters: {
        q1: "ไตรมาส 1",
        q2: "ไตรมาส 2",
        q3: "ไตรมาส 3",
        q4: "ไตรมาส 4",
      },
      months: {
        jan: "ม.ค.",
        feb: "ก.พ.",
        mar: "มี.ค.",
        apr: "เม.ย.",
        may: "พ.ค.",
        jun: "มิ.ย.",
        jul: "ก.ค.",
        aug: "ส.ค.",
        sep: "ก.ย.",
        oct: "ต.ค.",
        nov: "พ.ย.",
        dec: "ธ.ค.",
      },
      note: "หมายเหตุ: สถิติชุดนี้คือจำนวนครั้งที่ประชาชนกดเข้าสู่ระบบบริการหรือเปิดคู่มือบนเว็บไซต์ — ใช้เป็นหลักฐานประกอบการประเมิน ITA O28 ได้ แต่ห้ามนำสถิติการเข้าชมเว็บไซต์หรือสถิติการรับส่งหนังสือมาใช้แทน (ข้อควรระวัง ITA §3.4)",
      empty: "ยังไม่มีข้อมูลสถิติการใช้งาน — ตัวเลขจะเริ่มบันทึกเมื่อผู้ใช้กดปุ่มเข้าสู่ระบบหรือคู่มือบนหน้า e-Service",
      noData: "—",
      accessLabel: "เข้าสู่ระบบ",
      manualLabel: "คู่มือ",
      inactiveLabel: "ปิดใช้งาน",
    },
  },
};

export const eservicesEn: EServicesDictionary = {
  eservices: {
    eyebrow: "e-Services",
    title: "Online services for everyone",
    subtitle: "Pay taxes, register for welfare, apply for permits and track your applications — from your home or the office.",
    details: "View details",
    access: "Access service",
    manual: "User manual",
    viewAll: "View all services",
    back: "Back to all services",
    related: "Related services",
    notFoundTitle: "Service not found",
    notFoundHint: "The service you are looking for could not be found.",
    count: "services",
    status: {
      online: "100% online",
      inperson: "In-person required",
      hybrid: "Online + in-person",
      pending: "Pending",
      in_review: "In review",
      approved: "Approved",
      rejected: "Rejected",
    },
    audience: "For",
    fees: "Fees",
    processing: "Processing time",
    prerequisites: "What you need",
    documents: "Documents required",
    steps: "How to apply",
    manualTitle: "Citizen manual",
    manualBadge: "All 6 elements (ITA O28)",
    mServiceName: "Service name",
    mProcessSteps: "How to apply",
    mDuration: "Processing time",
    mChannels: "Service channels / responsible unit",
    mFeeInfo: "Fees",
    mRequiredDocuments: "Required documents",
    about: "About this service",
    contact: "Contact the service desk",
    contactHint: "Need help? Call us during office hours (Mon–Fri 08:30–16:30).",
    sso: "Sign in with ThaID",
    ssoNote: "Demo preview: national digital ID (ThaID) sign-in will be activated together with the full e-service system.",
    ssoClose: "Dismiss notice",
    citizen: {
      title: "Citizen Services",
      desc: "Tax payments, waste fees, social welfare registration and general requests.",
    },
    business: {
      title: "Business Services",
      desc: "Health & safety licences and building permits for local businesses.",
    },
    tracking: {
      title: "Tracking & Support",
      desc: "Follow your application, pay online, and browse manuals and fee schedules.",
    },
    applyEyebrow: "Apply online",
    applyTitle: "Apply directly on this website",
    applySubtitle: "File complaints, apply for welfare, request public information and book queues or venues — right here, with a tracking code for every application.",
    applyCta: "Apply now",
    trackCta: "Track an application",
    myCta: "My submissions",
    myTitle: "My submissions",
    mySubtitle: "Enter the email you applied with to see all your requests and their latest status.",
    myEmailPlaceholder: "Email used when applying",
    myLookup: "Find my submissions",
    myBusy: "Searching…",
    myInvalid: "Please enter a valid email address.",
    myEmpty: "No submissions found for this email.",
    myError: "Search failed. Please try again.",
    myCount: "{count} found",
    myCurrentStepLabel: "Current step",
    myTrackLink: "Track status",
    trackTitle: "Track an application",
    trackSubtitle: "Enter the tracking code from your acknowledgement slip to see how your application is progressing.",
    trackPlaceholder: "e.g. TRK-20260818-9A2F",
    trackSubmit: "Search",
    trackNotFound: "No application matches this code. Please check the code and try again.",
    trackCodeLabel: "Tracking code",
    trackServiceLabel: "Service",
    trackApplicantLabel: "Applicant",
    trackSubmittedLabel: "Submitted",
    trackAdminResponseLabel: "Message from staff",
    trackTimelineLabel: "Approval steps",
    trackAuditLabel: "Activity log",
    statusPending: "Pending",
    statusInReview: "In review",
    statusApproved: "Approved",
    statusRejected: "Rejected",
    stepStatus: {
      pending: "Pending",
      approved: "Approved",
      rejected: "Rejected",
      skipped: "Skipped",
    },
    formApplicant: "Applicant details",
    formApplicantName: "Full name",
    formApplicantPhone: "Phone number",
    formApplicantEmail: "Email (optional)",
    formEmailVerified: "Verified email",
    formGoogleConnect: "Sign in with Google",
    formGoogleConnected: "Google connected",
    formLineConnect: "Sign in with LINE",
    formLineConnected: "LINE connected",
    formOauthDisconnect: "Disconnect",
    formOauthError: "Could not verify your identity through the external provider. Please try again.",
    formOauthHint: "Sign in to auto-fill your details and receive result notifications.",
    formSubmit: "Submit application",
    formSubmitting: "Submitting…",
    formSuccessTitle: "Application submitted",
    formSuccessBody: "Keep this tracking code to follow the progress of your application.",
    formSuccessTrack: "Track this application",
    formRequired: "Please provide your name and phone number.",
    formEmailInvalid: "Invalid email format — please check and try again.",
    formError: "Could not submit the application. Please try again.",
    requiredHint: "Fields marked with * are required.",
    preview: {
      eyebrow: "e-Services",
      title: "Do it online, save a trip",
      subtitle: "Pay local taxes, register for welfare grants, apply for permits and track applications — right from your phone.",
    },
    top: {
      title: "Popular services",
      subtitle: "The services residents use most — available on any device.",
    },
  },
  admin: {
    eserviceEditor: {
      title: "Manage e-Services",
      subtitle: "Add, edit or disable online services — manage the access link (serviceUrl), manual (manualUrl), icon and bilingual content per e-services.md.",
      listTitle: "Services",
      listEmpty: "No services yet",
      newService: "New service",
      editService: "Edit service",
      back: "Back to services",
      slugLabel: "Slug (URL)",
      slugHint: "Service identifier, e.g. tax-payment",
      codeLabel: "Service code",
      codePlaceholder: "e.g. ES-01 or O28",
      iconLabel: "Icon",
      iconHint: "Icon key (receipt, building, search, …) — falls back to a default when unknown.",
      categoryLabel: "Category",
      statusLabel: "Channel status",
      sortOrderLabel: "Order",
      linksLabel: "Links (ITA O28)",
      serviceUrlLabel: "Access URL (serviceUrl)",
      serviceUrlPlaceholder: "https://…",
      manualUrlLabel: "Manual URL (manualUrl)",
      urlGroupRoutes: "Site routes",
      urlGroupPages: "Web pages (Tiptap)",
      urlGroupDynamic: "Builder pages (Craft.js)",
      urlEmpty: "No matching page — type a URL to use it",
      openLabel: "Open link in a new tab",
      titleLabel: "Service name",
      thLabel: "Thai",
      enLabel: "English",
      shortDescLabel: "Short description",
      descriptionLabel: "Full description",
      audienceLabel: "Audience",
      feesLabel: "Fees",
      processingTimeLabel: "Processing time",
      prerequisitesLabel: "Prerequisites",
      addPrerequisite: "Add prerequisite",
      documentsLabel: "Required documents",
      addDocument: "Add document",
      stepsLabel: "How to apply",
      addStep: "Add step",
      stepTitleLabel: "Step title",
      stepDescLabel: "Step details",
      manualDetailLabel: "Citizen manual (ITA O28)",
      manualDetailHint: "All 6 elements required per ITA O28 — no blanks allowed. Empty elements are auto-filled with explicit text such as \"No service fee is charged\" or \"No supporting documents required\".",
      manualServiceNameLabel: "Service name",
      manualProcessStepsLabel: "How to apply",
      manualDurationLabel: "Processing time",
      manualChannelsLabel: "Service channels / responsible unit",
      manualFeeInfoLabel: "Fees",
      manualRequiredDocumentsLabel: "Required documents",
      addManualStep: "Add step",
      addManualChannel: "Add channel",
      addManualDocument: "Add document",
      manualSyncHint: "Blank fields are auto-filled from the details above on save.",
      thaIdLabel: "Supports ThaID national digital ID",
      activeLabel: "Show on the website (enabled)",
      inactiveLabel: "Disabled (hidden from the site)",
      saveLabel: "Save service",
      savingLabel: "Saving…",
      savedLabel: "Saved",
      saveErrorLabel: "Could not save the service",
      notFoundTitle: "Service not found",
      categories: {
        citizen: "Citizen Services",
        business: "Business Services",
        tracking: "Tracking & Support",
      },
      statuses: {
        online: "100% online",
        inperson: "In-person required",
        hybrid: "Online + in-person",
      },
      icons: {
        receipt: "Receipt",
        trash: "Trash / waste",
        heart: "Welfare (heart)",
        megaphone: "Announcement (megaphone)",
        briefcase: "Business (briefcase)",
        building: "Building",
        search: "Search",
        "credit-card": "Credit card",
        book: "Manual (book)",
      },
      active: "Active",
      inactive: "Inactive",
      edit: "Edit",
      submissionsLink: "Citizen submissions (review/approve)",
    },
    basicEServiceSubmissions: {
      title: "Citizen submissions (Basic E-Services)",
      subtitle: "Review, approve with a digital signature, or reject applications citizens submitted via /eservices/apply — every step is audit-trailed.",
      back: "Back to e-Services",
      empty: "No submissions yet",
      viewDetail: "View",
      exportCsv: "Export CSV",
      exportPdf: "Export PDF",
      exportPdfOne: "Download PDF",
      exportHint: "Download all submissions (CSV/PDF) including email delivery status.",
      trackingCol: "Tracking code",
      serviceCodeCol: "Service code",
      serviceCol: "Service",
      applicantCol: "Applicant",
      phoneCol: "Phone",
      statusCol: "Status",
      emailCheckCol: "Email check",
      emailDeliveryCol: "Email delivery",
      lineDeliveryCol: "LINE delivery",
      submittedCol: "Submitted",
      completedCol: "Completed",
      adminResponseCol: "Staff response",
      dataCol: "Application data",
      statuses: {
        pending: "Pending",
        in_review: "In review",
        approved: "Approved",
        rejected: "Rejected",
      },
      stepStatuses: {
        pending: "Pending",
        approved: "Approved",
        rejected: "Rejected",
        skipped: "Skipped",
      },
      noSteps: "No approval steps",
      stepsLabel: "Approval steps",
      approverLabel: "Approver",
      assignedRoleLabel: "Assigned role",
      roleLabels: {
        officer: "Officer",
        director: "Director",
        itaCoordinator: "ITA coordinator",
        superAdmin: "System admin",
      },
      signatureLabel: "Digital signature",
      decidedAtLabel: "Action taken",
      noPendingAction: "No pending steps left to act on for this submission.",
      certTitle: "Digital signature certificate",
      certIssuedLabel: "Issued at",
      certSignerLabel: "Signer",
      certStepLabel: "Step",
      certHashLabel: "Signature hash",
      certPrint: "Print / Save as PDF",
      certNote: "This digital signature was recorded per the Electronic Transactions Act B.E. 2565 (2022).",
      certNotSigned: "This step has no digital signature yet.",
      remarksPlaceholder: "Remarks / instructions (optional)",
      approve: "Approve & sign",
      reject: "Reject",
      actionFailed: "Action failed. Please try again.",
      batchApprove: "Approve all pending",
      batchApproveHint: "Sign and approve every step of pending/in-review submissions and email each applicant the result.",
      batchBusy: "Approving…",
      batchDone: "Approved {count} submissions and emailed the applicants",
      emailsLabel: "Notification emails",
      emailRecipient: "To",
      emailSubject: "Subject",
      emailSentAt: "Sent",
      emailStatuses: {
        sent: "Delivered",
        skipped: "Skipped (no Resend key)",
        failed: "Failed",
      },
      emailPreview: "Preview the email the applicant received",
      emailEmpty: "No notification email has been sent",
      emailLabel: "Email",
      lineLabel: "LINE notifications (LINE OA)",
      lineIdLabel: "LINE ID",
      lineRecipient: "To",
      lineMessage: "Message",
      lineEmpty: "No LINE notification has been sent",
      emailCheckLabel: "Email check (at submit)",
      emailCheckStatuses: {
        ok: "Reachable",
        invalid: "Invalid format",
        no_mx: "No mail server",
        unknown: "Not checked",
      },
      attachmentsLabel: "Attachments",
      noAttachments: "No attachments",
      submittedAtLabel: "Submitted",
      completedAtLabel: "Completed",
      auditLabel: "Audit trail",
      auditEmpty: "No audit entries yet.",
      actorCol: "Actor",
      ipCol: "IP",
      detailCol: "Details",
      auditActions: {
        submit: "Submitted",
        approve: "Approved & signed",
        reject: "Rejected",
        emailSent: "Notification email sent",
      },
      dashboard: {
        title: "My tasks (e-Approval)",
        subtitle: "Submissions awaiting approval from your role — approve and sign digitally right from this page",
        myTasks: "{count} tasks awaiting you",
        allRoles: "All roles",
        empty: "No pending tasks for your role",
        pendingStepCol: "Awaiting step",
        assignedRoleCol: "Assigned role",
        awaitingSince: "Awaiting since",
      },
    },
    eserviceStats: {
      title: "E-Service usage statistics",
      subtitle: "How often citizens actually used each service (access) and opened the usage manual, monthly/quarterly — kept separate from website visit statistics per ITA caution §3.4",
      yearLabel: "Year",
      monthView: "Monthly",
      quarterView: "Quarterly",
      thisMonth: "This month",
      thisQuarter: "This quarter",
      yearTotal: "Year total",
      activeServices: "Active services",
      serviceCol: "Service",
      codeCol: "Code",
      totalCol: "Total",
      manualHint: "Manual opens",
      quarters: {
        q1: "Q1",
        q2: "Q2",
        q3: "Q3",
        q4: "Q4",
      },
      months: {
        jan: "Jan",
        feb: "Feb",
        mar: "Mar",
        apr: "Apr",
        may: "May",
        jun: "Jun",
        jul: "Jul",
        aug: "Aug",
        sep: "Sep",
        oct: "Oct",
        nov: "Nov",
        dec: "Dec",
      },
      note: "Note: these counts are how many times visitors opened the real service or its manual from the website — usable as ITA O28 evidence, but website visit statistics or document-throughput statistics must NOT be substituted (ITA caution §3.4).",
      empty: "No usage data yet — counts start recording when visitors click the access or manual button on the e-Service pages.",
      noData: "—",
      accessLabel: "Access",
      manualLabel: "Manual",
      inactiveLabel: "Inactive",
    },
  },
};
