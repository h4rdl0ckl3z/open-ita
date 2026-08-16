export interface Dictionary {
  common: {
    skipToContent: string;
    notFoundTitle: string;
    notFoundDesc: string;
  };
  meta: {
    siteName: string;
    title: string;
    description: string;
  };
  demo: {
    banner: string;
  };
  nav: {
    home: string;
    eservices: string;
    ita: string;
    itaDocuments: string;
    itaPortal: string;
    itaReports: string;
    news: string;
    egp: string;
    contact: string;
    main: string;
    menu: string;
    close: string;
    bottom: string;
  };
  language: {
    label: string;
    thai: string;
    english: string;
  };
  search: {
    placeholder: string;
    label: string;
    targetLabel: string;
    documents: string;
    news: string;
    tabDocuments: string;
    tabNews: string;
    egp: string;
    tabEgp: string;
    submit: string;
    clear: string;
  };
  theme: {
    dark: string;
    light: string;
    label: string;
  };
  a11y: {
    label: string;
    small: string;
    default: string;
    large: string;
    contrastOn: string;
    contrastOff: string;
  };
  consent: {
    title: string;
    text: string;
    link: string;
    acceptAll: string;
    essential: string;
  };
  promo: {
    label: string;
    slide: string;
    of: string;
    prev: string;
    next: string;
    play: string;
    pause: string;
    slides: Array<{
      tag: string;
      title: string;
      desc: string;
      cta: string;
      href: string;
      image: string;
    }>;
  };
  announcement: {
    close: string;
  };
  highlights: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    tax: string;
    track: string;
    report: string;
    complaint: string;
  };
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
    };
    audience: string;
    fees: string;
    processing: string;
    prerequisites: string;
    documents: string;
    steps: string;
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
  privacy: {
    eyebrow: string;
    title: string;
    subtitle: string;
    intro: string;
    sections: Array<{
      title: string;
      body: string;
    }>;
  };
  terms: {
    eyebrow: string;
    title: string;
    subtitle: string;
    intro: string;
    sections: Array<{
      title: string;
      body: string;
    }>;
  };
  cookies: {
    eyebrow: string;
    title: string;
    subtitle: string;
    intro: string;
    sections: Array<{
      title: string;
      body: string;
      bullets?: Array<string>;
    }>;
  };
  sitemap: {
    eyebrow: string;
    title: string;
    subtitle: string;
    main: string;
    documents: string;
    news: string;
    legal: string;
    egp: string;
  };
  fab: {
    report: string;
    scrollTop: string;
  };
  install: {
    title: string;
    body: string;
    cta: string;
    iosHint: string;
    dismiss: string;
  };
  push: {
    eyebrow: string;
    pageTitle: string;
    pageSubtitle: string;
    intro: string;
    notSupported: string;
    subscribed: string;
    notSubscribed: string;
    enable: string;
    disable: string;
    sendTest: string;
    testLabel: string;
    testPlaceholder: string;
    testTitle: string;
    testBody: string;
    sent: string;
    errorEnable: string;
    errorDisable: string;
    errorSend: string;
    demoNote: string;
  };
  dateFilter: {
    label: string;
    year: string;
    month: string;
    day: string;
    allYears: string;
    allMonths: string;
    allDays: string;
    apply: string;
    clear: string;
  };
  hero: {
    badge: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    scoreLabel: string;
    scoreYear: string;
    rating: string;
    trust1: string;
    trust2: string;
    trust3: string;
    statIndicators: string;
    statDocuments: string;
    statDownloads: string;
    statScore: string;
  };
  heroPresets: {
    search: {
      label: string;
      eyebrow: string;
      title: string;
      subtitle: string;
      trendingLabel: string;
      trending: Array<{
        label: string;
        target: string;
        query: string;
      }>;
    };
    executive: {
      label: string;
      eyebrow: string;
      title: string;
      subtitle: string;
      ctaPrimary: string;
      ctaSecondary: string;
      videoTitle: string;
      videoLabel: string;
    };
  };
  corporate: {
    features: {
      eyebrow: string;
      title: string;
      subtitle: string;
    };
    testimonials: {
      eyebrow: string;
      title: string;
      subtitle: string;
    };
    pricing: {
      eyebrow: string;
      title: string;
      subtitle: string;
      popular: string;
      cta: string;
      contactHint: string;
    };
    contact: {
      eyebrow: string;
      title: string;
      subtitle: string;
      addressLabel: string;
      phoneLabel: string;
      emailLabel: string;
      hoursLabel: string;
      mapLabel: string;
      cta: string;
    };
  };
  admin: {
    dashboard: {
      title: string;
      subtitle: string;
      tools: string;
      overview: string;
      recentActivity: string;
      noActivity: string;
      open: string;
      statPages: string;
      statEServices: string;
      statEServicesInactive: string;
      statItaTopics: string;
      statItaYears: string;
      statItaPublished: string;
      statItaPreparing: string;
      statItaPending: string;
      statItaAvgScore: string;
      statThemes: string;
      statThemesActive: string;
      statApprovalDocs: string;
      statApprovalPending: string;
      toolPages: string;
      toolPagesDesc: string;
      toolItaYears: string;
      toolItaYearsDesc: string;
      toolEServices: string;
      toolEServicesDesc: string;
      toolEServiceStats: string;
      toolNavigation: string;
      toolNavigationDesc: string;
      toolTheme: string;
      toolThemeDesc: string;
      toolSettings: string;
      toolSettingsDesc: string;
      auditModule: string;
      auditAction: string;
      auditActor: string;
      auditTime: string;
      navConfig: string;
      collapseSidebar: string;
      expandSidebar: string;
      collapseSidebarShortcut: string;
      expandSidebarShortcut: string;
      sidebarCollapsedAnnounce: string;
      sidebarExpandedAnnounce: string;
      shortcutsLabel: string;
      sidebarPrefsTitle: string;
      sidebarPrefsDesc: string;
      sidebarPrefsReset: string;
      sidebarPrefsResetDone: string;
      roleAdmin: string;
      trendTitle: string;
      trendSubtitle: string;
      trendEmpty: string;
      trendNeedMore: string;
      trendNote: string;
      trendExportLabel: string;
      trendExportPng: string;
      trendPassZone: string;
      trendBelowZone: string;
      trendExportCsv: string;
      trendAverage: string;
      trendTarget: string;
      toolScoreHistory: string;
      toolAuditLogs: string;
    };
    themeEditor: {
      title: string;
      subtitle: string;
      demoNotice: string;
      presetsLabel: string;
      shapeLabel: string;
      shapeSharp: string;
      shapeRounded: string;
      bodyFontLabel: string;
      headingFontLabel: string;
      heroLabel: string;
      paletteLabel: string;
      lightLabel: string;
      darkLabel: string;
      sectionsLabel: string;
      visibleLabel: string;
      moveUpLabel: string;
      moveDownLabel: string;
      contrastLabel: string;
      contrastPass: string;
      contrastFail: string;
      settingsContrastTitle: string;
      settingsContrastPass: string;
      settingsContrastFail: string;
      settingsContrastDesc: string;
      saveLabel: string;
      saveAnywayLabel: string;
      savingLabel: string;
      savedLabel: string;
      saveErrorLabel: string;
      resetLabel: string;
      saveBlockedTitle: string;
      saveBlockedHint: string;
      contrastFixHint: string;
      sectionLabels: {
        stats: string;
        "e-service-grid": string;
        "news-feed": string;
        announcements: string;
        "open-data": string;
        "gov-ita": string;
        features: string;
        testimonials: string;
        pricing: string;
        "contact-map": string;
      };
      heroLabels: {
        "gov-slider": string;
        "search-centric": string;
        "executive-split": string;
      };
    };
    themeSettings: {
      title: string;
      description: string;
      checkAllLabel: string;
      showAllLabel: string;
      showFailuresLabel: string;
      allPassLabel: string;
      failCountLabel: string;
      emptyLabel: string;
      nameCol: string;
      keyCol: string;
      statusCol: string;
      contrastCol: string;
      actionCol: string;
      activeLabel: string;
      inactiveLabel: string;
      passLabel: string;
      failLabel: string;
      activateLabel: string;
      activatingLabel: string;
    };
    siteSettings: {
      title: string;
      subtitle: string;
      demoNotice: string;
      identityLabel: string;
      nameLabel: string;
      siteUrlLabel: string;
      orgNameLabel: string;
      orgShortLabel: string;
      thLabel: string;
      enLabel: string;
      contactLabel: string;
      emailLabel: string;
      phoneLabel: string;
      addressLabel: string;
      hoursLabel: string;
      linksLabel: string;
      naccLabel: string;
      itasLabel: string;
      urlLabel: string;
      socialLabel: string;
      facebookLabel: string;
      lineLabel: string;
      youtubeLabel: string;
      xLabel: string;
      mapLabel: string;
      mapEmbedUrlLabel: string;
      saveLabel: string;
      savingLabel: string;
      savedLabel: string;
      saveErrorLabel: string;
      resetLabel: string;
    };
    login: {
      title: string;
      subtitle: string;
      emailLabel: string;
      passwordLabel: string;
      submitLabel: string;
      submittingLabel: string;
      errorLabel: string;
      unauthorizedLabel: string;
      backLabel: string;
      demoHint: string;
      signOutLabel: string;
      signedInAs: string;
    };
    itaContent: {
      title: string;
      subtitle: string;
      thTab: string;
      enTab: string;
      componentsTab: string;
      thLabel: string;
      enLabel: string;
      emptyHint: string;
      componentsHint: string;
      componentStatusLabel: string;
      componentTitleLabel: string;
      componentFilesLabel: string;
      componentAddFileLabel: string;
      componentRemoveFileLabel: string;
      componentNotesLabel: string;
      componentAddLabel: string;
      componentRemoveLabel: string;
      componentCodeLabel: string;
      componentRequirementsLabel: string;
      statuses: {
        pending: string;
        in_progress: string;
        ready: string;
        published: string;
      };
      saveLabel: string;
      savingLabel: string;
      savedLabel: string;
      saveErrorLabel: string;
      toolbar: {
        bold: string;
        italic: string;
        strike: string;
        heading2: string;
        heading3: string;
        bulletList: string;
        orderedList: string;
        quote: string;
        code: string;
        undo: string;
        redo: string;
      };
    };
    pageEditor: {
      title: string;
      subtitle: string;
      listTitle: string;
      listEmpty: string;
      newPage: string;
      editPage: string;
      back: string;
      slugLabel: string;
      slugHint: string;
      titleLabel: string;
      thLabel: string;
      enLabel: string;
      contentLabel: string;
      thTab: string;
      enTab: string;
      previewLabel: string;
      previewEmpty: string;
      saveLabel: string;
      savingLabel: string;
      savedLabel: string;
      saveErrorLabel: string;
      deletePage: string;
      deleteConfirm: string;
      notFoundTitle: string;
      updatedAt: string;
    };
    itaYearEditor: {
      title: string;
      subtitle: string;
      listTitle: string;
      listEmpty: string;
      newYear: string;
      editYear: string;
      back: string;
      codeLabel: string;
      yearLabel: string;
      yearPlaceholder: string;
      yearHint: string;
      titleLabel: string;
      thLabel: string;
      enLabel: string;
      documentTypeLabel: string;
      documentTypeUpload: string;
      documentTypeExternalUrl: string;
      documentUrlLabel: string;
      documentUrlPlaceholder: string;
      fileKeyLabel: string;
      attachmentsLabel: string;
      attachmentsHint: string;
      addAttachment: string;
      removeAttachment: string;
      attachmentTitleLabel: string;
      fileSizeLabel: string;
      fileTypeLabel: string;
      sortOrderLabel: string;
      saveLabel: string;
      savingLabel: string;
      savedLabel: string;
      saveErrorLabel: string;
      notFoundTitle: string;
      emptyYears: string;
      updatedAt: string;
      documents: string;
      yearBadge: string;
      progressLabel: string;
      progressHint: string;
      groupLabel: string;
      statusLabel: string;
      scoreLabel: string;
      groups: {
        basic: string;
        procurement: string;
        hr: string;
        integrity: string;
      };
      statuses: {
        published: string;
        preparing: string;
        pending: string;
      };
      noGroup: string;
      noStatus: string;
      noScore: string;
    };
    itaScoreHistory: {
      title: string;
      subtitle: string;
      listEmpty: string;
      indicatorCol: string;
      indicatorsCol: string;
      yearsLabel: string;
      noScore: string;
      avgLabel: string;
      publishedLabel: string;
      groupAvg: string;
      viewYear: string;
      needsTitle: string;
      needsDesc: string;
      needsFilter: string;
      needsActive: string;
      showAll: string;
      editScore: string;
      saving: string;
      saved: string;
      saveError: string;
      scorePlaceholder: string;
      openYear: string;
      exportCsv: string;
      statusLatest: string;
      titleTh: string;
      titleEn: string;
    };
    navigation: {
      title: string;
      subtitle: string;
      newRoot: string;
      newChild: string;
      editItem: string;
      deleteItem: string;
      deleteConfirm: string;
      moveUp: string;
      moveDown: string;
      saveLabel: string;
      cancelLabel: string;
      savingLabel: string;
      titleThLabel: string;
      titleThPlaceholder: string;
      titleEnLabel: string;
      titleEnPlaceholder: string;
      internalUrlLabel: string;
      internalUrlPlaceholder: string;
      externalUrlLabel: string;
      externalUrlPlaceholder: string;
      targetLabel: string;
      targetSelf: string;
      targetBlank: string;
      activeLabel: string;
      inactiveLabel: string;
      childrenLabel: string;
      savedOk: string;
      deletedOk: string;
      movedOk: string;
      emptyTree: string;
      urlHint: string;
      resetToStatic: string;
    };
    auditLogs: {
      title: string;
      subtitle: string;
      moduleLabel: string;
      actionLabel: string;
      searchLabel: string;
      searchPlaceholder: string;
      fromLabel: string;
      toLabel: string;
      applyLabel: string;
      clearLabel: string;
      allModules: string;
      allActions: string;
      noResults: string;
      totalLabel: string;
      timeCol: string;
      moduleCol: string;
      actionCol: string;
      userCol: string;
      entityCol: string;
      ipCol: string;
      detailsLabel: string;
      oldValuesLabel: string;
      newValuesLabel: string;
      metadataLabel: string;
      userAgentLabel: string;
      prevPage: string;
      nextPage: string;
      pageInfo: string;
      noEntity: string;
      quickToday: string;
      quick7Days: string;
      quick30Days: string;
      exportLabel: string;
      exportCsv: string;
      exportPdf: string;
      generatedLabel: string;
      printLabel: string;
      backLabel: string;
    };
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
  auth: {
    eyebrow: string;
    signIn: {
      title: string;
      subtitle: string;
      back: string;
    };
    signUp: {
      title: string;
      subtitle: string;
    };
    signOut: {
      title: string;
      subtitle: string;
    };
  };
  quick: {
    eyebrow: string;
    title: string;
    subtitle: string;
    docs: string;
    policy: {
      title: string;
      desc: string;
    };
    procurement: {
      title: string;
      desc: string;
    };
    hr: {
      title: string;
      desc: string;
    };
    budget: {
      title: string;
      desc: string;
    };
  };
  ita: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cta: string;
    published: string;
    preparing: string;
    pending: string;
    groups: {
      basic: {
        label: string;
        range: string;
        desc: string;
      };
      procurement: {
        label: string;
        range: string;
        desc: string;
      };
      hr: {
        label: string;
        range: string;
        desc: string;
      };
      integrity: {
        label: string;
        range: string;
        desc: string;
      };
    };
    summary: {
      published: string;
      preparing: string;
      pending: string;
      avgScore: string;
      count: string;
      all: string;
      filterLabel: string;
      searchPlaceholder: string;
      searchClear: string;
      empty: string;
      emptyHint: string;
      componentsPublished: string;
      componentsAllPublished: string;
      componentsSummary: string;
      componentsBreakdownToggle: string;
      componentsTooltipTitle: string;
      componentsTooltipEdit: string;
    };
  };
  itaPortal: {
    title: string;
    subtitle: string;
  };
  itaReports: {
    title: string;
    subtitle: string;
    eyebrow: string;
    score: string;
    download: string;
    published: string;
    empty: string;
    all: string;
    filterLabel: string;
    fiscalYear: string;
    apply: string;
    count: string;
  };
  egp: {
    eyebrow: string;
    title: string;
    subtitle: string;
    count: string;
    all: string;
    filterLabel: string;
    about: {
      title: string;
      badge: string;
      desc: string;
    };
    method: string;
    department: string;
    budget: string;
    published: string;
    deadline: string;
    download: string;
    viewDetail: string;
    back: string;
    details: string;
    other: string;
    noDeadline: string;
    empty: string;
    emptyHint: string;
    searchResultsFor: string;
    searchEmpty: string;
    searchEmptyHint: string;
    clearSearch: string;
  };
  documents: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAll: string;
    download: string;
    downloads: string;
    size: string;
    published: string;
  };
  news: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAll: string;
    readMore: string;
    gallery: string;
  };
  gallery: {
    eyebrow: string;
    title: string;
    subtitle: string;
    count: string;
    photos: string;
    viewAlbum: string;
    openAlbum: string;
    backToNews: string;
    empty: string;
    emptyHint: string;
    filterLabel: string;
    yearLabel: string;
    filterEmpty: string;
    filterEmptyHint: string;
    clearFilters: string;
  };
  homeNews: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAll: string;
    readMore: string;
    tabs: {
      all: string;
      announcements: string;
      procurement: string;
      jobs: string;
    };
    empty: string;
  };
  notices: {
    eyebrow: string;
    title: string;
    subtitle: string;
    egp: {
      title: string;
      viewAll: string;
      refNo: string;
      published: string;
      deadline: string;
      download: string;
    };
    jobs: {
      title: string;
      viewAll: string;
      department: string;
      type: string;
      published: string;
      applyBy: string;
      download: string;
    };
  };
  opendata: {
    eyebrow: string;
    title: string;
    subtitle: string;
    infoTitle: string;
    infoSubtitle: string;
    statsTitle: string;
    statsSubtitle: string;
    viewAll: string;
    published: string;
    download: string;
    links: {
      ita: {
        title: string;
        desc: string;
      };
      portal: {
        title: string;
        desc: string;
      };
      reports: {
        title: string;
        desc: string;
      };
      egp: {
        title: string;
        desc: string;
      };
    };
  };
  newsPage: {
    all: string;
    filterLabel: string;
    result: string;
    empty: string;
    emptyHint: string;
    back: string;
    searchResultsFor: string;
    searchEmpty: string;
    searchEmptyHint: string;
    clearSearch: string;
  };
  newsDetail: {
    eyebrow: string;
    back: string;
    published: string;
    category: string;
    related: string;
    relatedDocs: string;
    attachment: string;
    attachmentDownload: string;
    notFoundTitle: string;
    gallery: string;
    video: string;
    galleryOpen: string;
    galleryClose: string;
    galleryPrev: string;
    galleryNext: string;
    galleryOf: string;
  };
  process: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: Array<{
      title: string;
      desc: string;
    }>;
  };
  cta: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primary: string;
    secondary: string;
    phoneLabel: string;
    emailLabel: string;
    addressLabel: string;
    hoursLabel: string;
  };
  itaNav: {
    title: string;
    count: string;
    searchPlaceholder: string;
    searchClear: string;
    menu: string;
    collapse: string;
    expand: string;
    ready: string;
    pending: string;
    empty: string;
    emptyHint: string;
    categories: {
      basic: {
        label: string;
        range: string;
      };
      participation: {
        label: string;
        range: string;
      };
      procurement: {
        label: string;
        range: string;
      };
      hr: {
        label: string;
        range: string;
      };
      budget: {
        label: string;
        range: string;
      };
      governance: {
        label: string;
        range: string;
      };
      eservices: {
        label: string;
        range: string;
      };
      ethics: {
        label: string;
        range: string;
      };
    };
  };
  itaPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    all: string;
    filterLabel: string;
    result: string;
    empty: string;
    emptyHint: string;
    back: string;
    searchResultsFor: string;
    searchEmpty: string;
    searchEmptyHint: string;
    clearSearch: string;
    archive: {
      eyebrow: string;
      title: string;
      subtitle: string;
      score: string;
      download: string;
    };
  };
  docDetail: {
    eyebrow: string;
    back: string;
    prevIndicator: string;
    nextIndicator: string;
    category: string;
    published: string;
    size: string;
    downloads: string;
    download: string;
    about: string;
    related: string;
    relatedNews: string;
    notFoundTitle: string;
    components: {
      title: string;
      hint: string;
      evidence: string;
      notes: string;
      statuses: {
        pending: string;
        in_progress: string;
        ready: string;
        published: string;
      };
    };
  };
  footer: {
    aboutTitle: string;
    aboutText: string;
    linksTitle: string;
    resourcesTitle: string;
    contactTitle: string;
    rights: string;
    credit: string;
    map: string;
    sitemap: string;
    privacy: string;
    terms: string;
    cookies: string;
    notifications: string;
    gallery: string;
    social: {
      facebook: string;
      line: string;
      youtube: string;
      x: string;
    };
    stats: {
      indicators: string;
      documents: string;
      downloads: string;
      score: string;
    };
    nacc: string;
    itas: string;
  };
}
