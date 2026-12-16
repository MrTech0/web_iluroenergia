import { SITE_CONFIG } from '@/config/site';
import { withBase, type Locale } from '@/i18n/routes';

const AVAILABLE_LANGUAGES = ['Spanish', 'Catalan'] as const;

const AREA_SERVED_SPAIN = {
  '@type': 'Country',
  name: 'Spain',
  identifier: SITE_CONFIG.contact.address.countryCode,
} as const;

const ORGANIZATION_DESCRIPTION: Record<Locale, string> = {
  es: 'Consultoría energética independiente en España para pymes y particulares: análisis gratuito de facturas de luz y gas, baterías de condensadores y fotovoltaica.',
  ca: 'Consultoria energètica independent a Espanya per a pimes i particulars: anàlisi gratuïta de factures de llum i gas, bateries de condensadors i fotovoltaica.',
};

function buildOrganizationUrl(siteUrl: string, basePath = '/'): string {
  const cleanSiteUrl = siteUrl.trim().replace(/\/+$/g, '');
  return `${cleanSiteUrl}${withBase('/', basePath)}`;
}

function parseOpeningHours(hours: string): { opens: string; closes: string } {
  const [opens = '08:00', closes = '14:00'] = hours
    .split(/[–-]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return { opens, closes };
}

/**
 * Build JSON-LD for `Organization` + `ProfessionalService` using `SITE_CONFIG` and `withBase`.
 */
export function buildOrganizationSchema(
  lang: Locale,
  siteUrl: string,
  basePath = '/',
): Record<string, unknown> {
  const orgUrl = buildOrganizationUrl(siteUrl, basePath);
  const { opens, closes } = parseOpeningHours(SITE_CONFIG.contact.hours);

  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${orgUrl}#organization`,
    name: SITE_CONFIG.brandName,
    description: ORGANIZATION_DESCRIPTION[lang],
    url: orgUrl,
    email: SITE_CONFIG.contact.email,
    telephone: SITE_CONFIG.contact.whatsappE164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE_CONFIG.contact.address.street,
      postalCode: SITE_CONFIG.contact.address.postalCode,
      addressLocality: SITE_CONFIG.contact.address.city,
      addressRegion: SITE_CONFIG.contact.address.region,
      addressCountry: SITE_CONFIG.contact.address.countryCode,
    },
    areaServed: AREA_SERVED_SPAIN,
    availableLanguage: [...AVAILABLE_LANGUAGES],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: SITE_CONFIG.contact.whatsappE164,
        contactType: 'customer service',
        email: SITE_CONFIG.contact.email,
        areaServed: SITE_CONFIG.contact.address.countryCode,
        availableLanguage: [...AVAILABLE_LANGUAGES],
      },
      {
        '@type': 'ContactPoint',
        telephone: SITE_CONFIG.contact.landlineHref,
        contactType: 'customer service',
        areaServed: SITE_CONFIG.contact.address.countryCode,
        availableLanguage: [...AVAILABLE_LANGUAGES],
      },
    ],
    openingHours: `Mo-Fr ${opens}-${closes}`,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens,
        closes,
      },
    ],
  };
}

/**
 * Build JSON-LD for a `Service` page, optionally marking it as a zero-cost EUR offer.
 */
export function buildServiceSchema(opts: {
  lang?: Locale;
  name: string;
  description: string;
  url: string;
  audience: string;
  priceZeroOffer?: boolean;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    url: opts.url,
    provider: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      email: SITE_CONFIG.contact.email,
    },
    areaServed: AREA_SERVED_SPAIN,
    audience: {
      '@type': 'Audience',
      audienceType: opts.audience,
    },
    ...(opts.priceZeroOffer
      ? {
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'EUR',
            availability: 'https://schema.org/InStock',
          },
        }
      : {}),
  };
}

/**
 * Build JSON-LD for a `FAQPage` block from question/answer pairs.
 */
export function buildFaqSchema(
  faqs: readonly { question: string; answer: string }[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Build JSON-LD for a Wiki `Article` page.
 */
export function buildArticleSchema(opts: {
  lang: Locale;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  updatedAt: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    url: opts.url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': opts.url,
    },
    inLanguage: opts.lang,
    datePublished: opts.publishedAt,
    dateModified: opts.updatedAt,
    author: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      email: SITE_CONFIG.contact.email,
    },
  };
}

/**
 * Build JSON-LD for the daily Spain MWh prices `Dataset` page attributing REE REData and OMIE.
 */
export function buildPriceTodayDatasetSchema(opts: {
  lang: Locale;
  name: string;
  description: string;
  url: string;
  dateModified: string;
  temporalCoverage: string;
  distributionUrl: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: opts.name,
    description: opts.description,
    url: opts.url,
    inLanguage: opts.lang,
    spatialCoverage: AREA_SERVED_SPAIN,
    temporalCoverage: opts.temporalCoverage,
    dateModified: opts.dateModified,
    creator: [
      {
        '@type': 'Organization',
        name: 'Red Eléctrica de España (REData / Redeia)',
        url: 'https://www.ree.es/',
      },
      {
        '@type': 'Organization',
        name: 'OMIE (Operador del Mercado Ibérico de Energía)',
        url: 'https://www.omie.es/',
      },
    ],
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      email: SITE_CONFIG.contact.email,
    },
    distribution: [
      {
        '@type': 'DataDownload',
        encodingFormat: 'application/json',
        contentUrl: opts.distributionUrl,
      },
    ],
  };
}

/**
 * Build JSON-LD for a `BreadcrumbList` with 1-based item positions.
 */
export function buildBreadcrumbSchema(
  items: readonly { name: string; url: string }[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
