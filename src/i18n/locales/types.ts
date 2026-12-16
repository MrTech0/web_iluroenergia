import type { Locale, PageKey } from '../routes';

export interface PageSeoMeta {
  title: string;
  description: string;
}

export interface FaqItemCopy {
  id: string;
  question: string;
  answer: string;
}

export interface ServicePillarCopy {
  badge: string;
  title: string;
  audienceTag: string;
  deliveryModelTag: string;
  description: string;
  highlights: readonly string[];
  ctaLabel: string;
}

export interface SimulationCopy {
  title: string;
  scenario: string;
  rows: readonly { label: string; value: string }[];
  note: string;
}

export interface ServiceDetailCopy {
  eyebrow: string;
  title: string;
  lead: string;
  audienceBadge: string;
  deliveryModelTitle: string;
  deliveryModelDescription: string;
  whatWeCheckTitle: string;
  whatWeCheckItems: readonly string[];
  whatToSendTitle: string;
  whatToSendItems: readonly string[];
  simulation: SimulationCopy;
  faqHeading: string;
  faqs: readonly FaqItemCopy[];
  ctaHeading: string;
  ctaDescription: string;
}

/**
 * Strictly typed bilingual UI dictionary contract enforced identically across `es.ts` and `ca.ts`.
 */
export interface SiteDictionary {
  locale: Locale;
  htmlLang: Locale;
  hreflang: 'es-ES' | 'ca';
  languageName: string;
  brandTagline: string;
  switchLanguage: {
    label: string;
    currentLabel: string;
    ariaLabel: string;
  };
  common: {
    skipToContent: string;
    mainNavLabel: string;
    breadcrumbLabel: string;
    homeBreadcrumbLabel: string;
    menuOpenLabel: string;
    menuCloseLabel: string;
    freeStudyBadge: string;
    simulationBadge: string;
    simulationDisclaimer: string;
    simulationConceptHeader: string;
    simulationDetailHeader: string;
    spainCoverageBadge: string;
    hoursPrefix: string;
    whatsappActionLabel: string;
    emailActionLabel: string;
    phoneActionLabel: string;
    copyEmailLabel: string;
    emailCopiedAnnouncement: string;
    copyEmailErrorAnnouncement: string;
  };
  nav: {
    home: string;
    services: string;
    analysis: string;
    capacitors: string;
    solar: string;
    prices: string;
    about: string;
    wiki: string;
    partners: string;
    contact: string;
    primaryCta: string;
  };
  footer: {
    summary: string;
    coverageNote: string;
    servicesHeading: string;
    companyHeading: string;
    contactHeading: string;
    legalHeading: string;
    hoursLabel: string;
    addressLabel: string;
    legalLabels: {
      legal: string;
      privacy: string;
      cookies: string;
      accessibility: string;
    };
    noCookiesStatement: string;
    copyrightSuffix: string;
  };
  pages: Record<PageKey, PageSeoMeta>;
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustHighlights: readonly string[];
  };
  audienceSplit: {
    heading: string;
    subheading: string;
    pymes: {
      badge: string;
      title: string;
      description: string;
      bullets: readonly string[];
      ctaLabel: string;
    };
    particulares: {
      badge: string;
      title: string;
      description: string;
      bullets: readonly string[];
      ctaLabel: string;
    };
  };
  pillars: {
    heading: string;
    subheading: string;
    analysis: ServicePillarCopy;
    capacitors: ServicePillarCopy;
    solar: ServicePillarCopy;
  };
  method: {
    heading: string;
    subheading: string;
    diagramAriaLabel: string;
    steps: readonly {
      number: string;
      title: string;
      detail: string;
    }[];
  };
  whyIluro: {
    heading: string;
    subheading: string;
    reasons: readonly {
      title: string;
      description: string;
    }[];
  };
  wikiPreview: {
    heading: string;
    subheading: string;
    viewAllLabel: string;
    readArticleLabel: string;
    minuteReadSuffix: string;
  };
  homeFaq: {
    heading: string;
    subheading: string;
    items: readonly FaqItemCopy[];
  };
  partnersTeaser: {
    eyebrow: string;
    heading: string;
    description: string;
    requirementHighlight: string;
    ctaLabel: string;
  };
  directContactBanner: {
    heading: string;
    description: string;
    privacyNote: string;
    privacyLinkLabel: string;
  };
  servicePages: {
    analysis: ServiceDetailCopy;
    capacitors: ServiceDetailCopy;
    solar: ServiceDetailCopy;
  };
  aboutPage: {
    eyebrow: string;
    title: string;
    lead: string;
    storyTitle: string;
    storyParagraphs: readonly string[];
    modelTitle: string;
    modelIntro: string;
    modelDirect: {
      title: string;
      badge: string;
      description: string;
    };
    modelPartners: {
      title: string;
      badge: string;
      description: string;
    };
    valuesTitle: string;
    values: readonly {
      title: string;
      description: string;
    }[];
    ctaHeading: string;
    ctaDescription: string;
  };
  partnersPage: {
    eyebrow: string;
    title: string;
    lead: string;
    requirementBadge: string;
    requirementTitle: string;
    requirementBody: string;
    scopesTitle: string;
    scopesIntro: string;
    scopes: readonly {
      title: string;
      description: string;
    }[];
    supportTitle: string;
    supportItems: readonly string[];
    faqHeading: string;
    faqs: readonly FaqItemCopy[];
    ctaHeading: string;
    ctaDescription: string;
  };
  wikiPage: {
    eyebrow: string;
    title: string;
    lead: string;
    filter: {
      audienceLabel: string;
      categoryLabel: string;
      allCategoriesLabel: string;
      audiences: {
        todos: string;
        pymes: string;
        particulares: string;
      };
      categories: {
        facturas: string;
        reactiva: string;
        solar: string;
        mercado: string;
      };
      resultsCountSingular: string;
      resultsCountPlural: string;
      emptyStateText: string;
      resetLabel: string;
    };
    article: {
      summaryHeading: string;
      readingTimeUnit: string;
      publishedLabel: string;
      updatedLabel: string;
      backToWikiLabel: string;
      faqHeading: string;
      ctaHeading: string;
      ctaDescription: string;
      ctaButtonLabel: string;
    };
  };
  contactRouter: {
    heading: string;
    subheading: string;
    profileLabel: string;
    profiles: {
      pyme: string;
      particular: string;
      colaborador: string;
    };
    topicLabel: string;
    topics: {
      factura: string;
      reactiva: string;
      fotovoltaica: string;
      colaboracion: string;
      general: string;
    };
    whatsappLabel: string;
    emailLabel: string;
    copyEmailLabel: string;
    emailCopiedLabel: string;
    phoneLabel: string;
    hoursLabel: string;
    privacyNote: string;
    privacyLinkLabel: string;
  };
  contactPage: {
    eyebrow: string;
    title: string;
    lead: string;
    channelsHeading: string;
    emailFieldLabel: string;
    phoneFieldLabel: string;
    hoursLabel: string;
    addressLabel: string;
    checklistTitle: string;
    checklistLead: string;
    checklistItems: readonly string[];
    noFormsNotice: string;
  };
  legalPages: {
    lastUpdatedLabel: string;
    pendingNotice: string;
    sidebarLandmarkLabel: string;
    legal: {
      eyebrow: string;
      title: string;
      lead: string;
    };
    privacy: {
      eyebrow: string;
      title: string;
      lead: string;
    };
    cookies: {
      eyebrow: string;
      title: string;
      lead: string;
      zeroCookiesBadge: string;
      storageKeyLabel: string;
    };
    accessibility: {
      eyebrow: string;
      title: string;
      lead: string;
      conformanceBadge: string;
    };
  };
  notFound: {
    pageTitle: string;
    pageDescription: string;
    eyebrow: string;
    heading: string;
    description: string;
    homeCta: string;
    servicesCta: string;
    wikiCta: string;
    contactCta: string;
  };
  rootFallback: {
    languageBarLabel: string;
    spanishLinkLabel: string;
    catalanLinkLabel: string;
  };
  homePricePreview: {
    eyebrow: string;
    heading: string;
    subheading: string;
    omieLabel: string;
    pvpcLabel: string;
    meanLabel: string;
    minLabel: string;
    maxLabel: string;
    sourceBadge: string;
    ctaLabel: string;
  };
  priceTodayPage: {
    eyebrow: string;
    title: string;
    lead: string;
    badges: {
      officialSources: string;
      timezone: string;
      beforeTaxes: string;
    };
    tabsAriaLabel: string;
    marketTabs: {
      omie: {
        label: string;
        shortLabel: string;
        description: string;
        audienceTag: string;
        resolutionNote: string;
      };
      pvpc: {
        label: string;
        shortLabel: string;
        description: string;
        audienceTag: string;
        resolutionNote: string;
      };
    };
    daySwitchAriaLabel: string;
    days: {
      today: string;
      tomorrow: string;
      tomorrowUnavailable: string;
    };
    staleNoticePrefix: string;
    kpis: {
      averageLabel: string;
      minLabel: string;
      maxLabel: string;
      kwhSuffix: string;
      mwhSuffix: string;
      vsYesterdayPrefix: string;
      higherThanYesterday: string;
      lowerThanYesterday: string;
      equalToYesterday: string;
      noYesterdayComparison: string;
      tierLabels: {
        low: string;
        mid: string;
        high: string;
      };
    };
    chart: {
      heading: string;
      captionPrefix: string;
      averageLineLabel: string;
      showTableLabel: string;
      hideTableLabel: string;
      showQuartersLabel: string;
      showHoursLabel: string;
      tableHeaders: {
        interval: string;
        level: string;
        priceMwh: string;
        priceKwh: string;
        rangeNote: string;
      };
    };
    weekHistory: {
      heading: string;
      subheading: string;
      dateHeader: string;
      omieAvgHeader: string;
      pvpcAvgHeader: string;
    };
    explain: {
      heading: string;
      subheading: string;
      cards: readonly {
        title: string;
        description: string;
      }[];
    };
    methodology: {
      heading: string;
      sourcesText: string;
      updatedPrefix: string;
      crossCheckVerifiedPrefix: string;
      crossCheckVerifiedSuffix: string;
      fallbackNoticeSeed: string;
    };
    ctaHeading: string;
    ctaDescription: string;
  };
}
