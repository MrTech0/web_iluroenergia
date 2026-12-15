import { describe, expect, it } from 'vitest';
import { SITE_CONFIG } from '../../src/config/site';
import type { Locale } from '../../src/i18n/routes';
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  type ContactProfile,
  type ContactTopic,
} from '../../src/lib/contact-links';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildServiceSchema,
} from '../../src/lib/schema';

const LOCALES: readonly Locale[] = ['es', 'ca'];
const PROFILES: readonly ContactProfile[] = ['pyme', 'particular', 'colaborador'];
const TOPICS: readonly ContactTopic[] = [
  'factura',
  'reactiva',
  'fotovoltaica',
  'colaboracion',
  'general',
];

function extractRawQueryParam(href: string, key: string): string {
  const query = href.split('?')[1] ?? '';
  const pairs = query.split('&');
  const match = pairs.find((pair) => pair.startsWith(`${key}=`));
  if (!match) {
    throw new Error(`Missing query param "${key}" in "${href}"`);
  }
  return match.slice(key.length + 1);
}

describe('contact link builders', () => {
  it('builds a valid tel: href from SITE_CONFIG', () => {
    expect(buildTelHref()).toBe(`tel:${SITE_CONFIG.contact.landlineHref}`);
  });

  it('builds Catalan collaborator WhatsApp href with safe encoding of l·l, accents, and spaces', () => {
    const href = buildWhatsAppHref({
      lang: 'ca',
      profile: 'colaborador',
      topic: 'colaboracion',
    });

    expect(href.startsWith(`https://wa.me/${SITE_CONFIG.contact.whatsappDigits}?text=`)).toBe(true);

    const rawQuery = href.split('?')[1] ?? '';
    expect(rawQuery.split('&')).toHaveLength(1);
    expect(rawQuery).not.toContain('+');

    const rawText = extractRawQueryParam(href, 'text');
    expect(rawText).toContain('%C2%B7');
    expect(rawText).toContain('%C3%B2');
    expect(rawText).toContain('%20');

    const decoded = decodeURIComponent(rawText);
    expect(decoded.toLowerCase()).toContain('autònom');
    expect(decoded.toLowerCase()).toContain('col·laboració');
  });

  it('builds Spanish pyme reactiva mailto href using encodeURIComponent without + for spaces', () => {
    const href = buildMailtoHref({
      lang: 'es',
      profile: 'pyme',
      topic: 'reactiva',
    });

    expect(href.startsWith(`mailto:${SITE_CONFIG.contact.email}?subject=`)).toBe(true);

    const rawQuery = href.split('?')[1] ?? '';
    expect(rawQuery.split('&')).toHaveLength(2);
    expect(rawQuery).not.toContain('+');

    const rawSubject = extractRawQueryParam(href, 'subject');
    const rawBody = extractRawQueryParam(href, 'body');
    expect(rawSubject).toContain('%20');
    expect(rawBody).toContain('%20');

    const subject = decodeURIComponent(rawSubject).toLowerCase();
    const body = decodeURIComponent(rawBody).toLowerCase();

    expect(subject).toContain('reactiva');
    expect(body).toContain('pyme');
    expect(body).toContain('baterías de condensadores');
  });

  it('produces non-empty, unique, cleanly encoded messages across every Locale × ContactProfile × ContactTopic', () => {
    const whatsappTexts = new Set<string>();
    const mailtoCombos = new Set<string>();

    for (const lang of LOCALES) {
      for (const profile of PROFILES) {
        for (const topic of TOPICS) {
          const waHref = buildWhatsAppHref({ lang, profile, topic });
          const mailHref = buildMailtoHref({ lang, profile, topic });

          expect(
            waHref.startsWith(`https://wa.me/${SITE_CONFIG.contact.whatsappDigits}?text=`),
          ).toBe(true);
          expect(mailHref.startsWith(`mailto:${SITE_CONFIG.contact.email}?subject=`)).toBe(true);

          const waRawQuery = waHref.split('?')[1] ?? '';
          const mailRawQuery = mailHref.split('?')[1] ?? '';
          expect(waRawQuery).not.toContain('+');
          expect(mailRawQuery).not.toContain('+');

          const waDecoded = decodeURIComponent(extractRawQueryParam(waHref, 'text'));
          const mailSubject = decodeURIComponent(extractRawQueryParam(mailHref, 'subject'));
          const mailBody = decodeURIComponent(extractRawQueryParam(mailHref, 'body'));

          expect(waDecoded.trim().length).toBeGreaterThan(20);
          expect(mailSubject.trim().length).toBeGreaterThan(10);
          expect(mailBody.trim().length).toBeGreaterThan(20);

          if (lang === 'ca' && topic === 'reactiva') {
            expect(waDecoded.toLowerCase()).toContain('bateries de condensadors');
          }
          if (topic === 'fotovoltaica') {
            expect(waDecoded.toLowerCase()).toContain('fotovoltaica');
          }

          whatsappTexts.add(`${lang}:${waDecoded}`);
          mailtoCombos.add(`${lang}:${mailSubject}|${mailBody}`);
        }
      }
    }

    expect(whatsappTexts.size).toBe(LOCALES.length * PROFILES.length * TOPICS.length);
    expect(mailtoCombos.size).toBe(LOCALES.length * PROFILES.length * TOPICS.length);
  });
});

describe('Schema.org JSON-LD generators', () => {
  it('builds Organization + ProfessionalService schema with Mataró address, contact points, hours, and basePath URL', () => {
    const schema = buildOrganizationSchema('es', 'https://www.iluroenergia.com');
    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toEqual(['Organization', 'ProfessionalService']);
    expect(schema.name).toBe(SITE_CONFIG.brandName);
    expect(schema.url).toBe('https://www.iluroenergia.com/');
    expect(schema.email).toBe(SITE_CONFIG.contact.email);
    expect(schema.availableLanguage).toEqual(['Spanish', 'Catalan']);
    expect(schema.areaServed).toEqual({
      '@type': 'Country',
      name: 'Spain',
      identifier: 'ES',
    });
    expect(schema.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: SITE_CONFIG.contact.address.street,
      postalCode: SITE_CONFIG.contact.address.postalCode,
      addressLocality: SITE_CONFIG.contact.address.city,
      addressRegion: SITE_CONFIG.contact.address.region,
      addressCountry: SITE_CONFIG.contact.address.countryCode,
    });
    expect(schema.openingHours).toBe('Mo-Fr 08:00-14:00');
    expect(schema.openingHoursSpecification).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '14:00',
      },
    ]);

    const serialized = JSON.stringify(schema);
    expect(serialized).toContain(SITE_CONFIG.contact.whatsappE164);
    expect(serialized).toContain(SITE_CONFIG.contact.landlineHref);

    const prefixedSchema = buildOrganizationSchema(
      'ca',
      'https://polca.github.io/',
      '/web_iluroenergia/',
    );
    expect(prefixedSchema.url).toBe('https://polca.github.io/web_iluroenergia/');
    expect('inLanguage' in schema).toBe(false);
    expect('inLanguage' in prefixedSchema).toBe(false);
  });

  it('builds Service schema with optional zero-price EUR Offer', () => {
    const freeService = buildServiceSchema({
      lang: 'es',
      name: 'Análisis gratuito de facturas de luz y gas',
      description: 'Estudio independiente para pymes y particulares.',
      url: 'https://www.iluroenergia.com/es/servicios/analisis-facturas/',
      audience: 'PYMES y particulares',
      priceZeroOffer: true,
    });

    expect(freeService['@context']).toBe('https://schema.org');
    expect(freeService['@type']).toBe('Service');
    expect('inLanguage' in freeService).toBe(false);
    expect(freeService.offers).toMatchObject({
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
    });

    const paidOrUnspecifiedService = buildServiceSchema({
      lang: 'ca',
      name: 'Estudi de fotovoltaica',
      description: 'Valoració honesta de rendibilitat.',
      url: 'https://www.iluroenergia.com/ca/serveis/fotovoltaica/',
      audience: 'Pimes i llars',
    });
    expect('inLanguage' in paidOrUnspecifiedService).toBe(false);
    expect(paidOrUnspecifiedService.offers).toBeUndefined();
  });

  it('builds FAQPage schema with Question and Answer mainEntity items', () => {
    const faq = buildFaqSchema([
      {
        question: '¿Tiene coste el análisis?',
        answer: 'No, es gratuito y sin compromiso.',
      },
      {
        question: '¿Trabajáis en toda España?',
        answer: 'Sí, desde nuestra sede en Mataró operamos en toda España.',
      },
    ]);

    expect(faq['@context']).toBe('https://schema.org');
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity).toEqual([
      {
        '@type': 'Question',
        name: '¿Tiene coste el análisis?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No, es gratuito y sin compromiso.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Trabajáis en toda España?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Sí, desde nuestra sede en Mataró operamos en toda España.',
        },
      },
    ]);
  });

  it('builds Article schema with dates, language, and Iluro Energía publisher', () => {
    const caArticle = buildArticleSchema({
      lang: 'ca',
      title: 'Què és el CUPS i on trobar-lo',
      description: 'Guia pràctica per entendre el codi CUPS.',
      url: 'https://www.iluroenergia.com/ca/wiki/que-es-el-cups/',
      publishedAt: '2026-01-15',
      updatedAt: '2026-02-01',
    });

    expect(caArticle).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Què és el CUPS i on trobar-lo',
      description: 'Guia pràctica per entendre el codi CUPS.',
      url: 'https://www.iluroenergia.com/ca/wiki/que-es-el-cups/',
      inLanguage: 'ca',
      datePublished: '2026-01-15',
      dateModified: '2026-02-01',
      publisher: {
        '@type': 'Organization',
        name: SITE_CONFIG.brandName,
        email: SITE_CONFIG.contact.email,
      },
    });

    const esArticle = buildArticleSchema({
      lang: 'es',
      title: 'Cómo entender tu factura de la luz',
      description: 'Guía práctica para entender los conceptos clave.',
      url: 'https://www.iluroenergia.com/es/wiki/entender-factura-luz/',
      publishedAt: '2026-01-15',
      updatedAt: '2026-02-01',
    });
    expect(esArticle.inLanguage).toBe('es');
  });

  it('builds BreadcrumbList schema with 1-based positions', () => {
    const breadcrumbs = buildBreadcrumbSchema([
      { name: 'Inicio', url: 'https://www.iluroenergia.com/es/' },
      { name: 'Servicios', url: 'https://www.iluroenergia.com/es/servicios/analisis-facturas/' },
    ]);

    expect(breadcrumbs).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Inicio',
          item: 'https://www.iluroenergia.com/es/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Servicios',
          item: 'https://www.iluroenergia.com/es/servicios/analisis-facturas/',
        },
      ],
    });
  });
});
