// @vitest-environment node
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { afterEach, describe, expect, it } from 'vitest';
import { SITE_CONFIG } from '../../src/config/site';
import { getDictionary } from '../../src/i18n/locales';
import { ROUTE_MAP, type Locale } from '../../src/i18n/routes';
import { buildMailtoHref, buildWhatsAppHref } from '../../src/lib/contact-links';

type AstroComponent = Parameters<AstroContainer['renderToString']>[0];

const astroModules = import.meta.glob<{ default: AstroComponent }>(
  [
    '../../src/pages/es/servicios/*.astro',
    '../../src/pages/ca/serveis/*.astro',
    '../../src/pages/es/colaboradores.astro',
    '../../src/pages/ca/col-laboradors.astro',
    '../../src/pages/es/contacto.astro',
    '../../src/pages/ca/contacte.astro',
  ],
  { eager: true },
);

function getAstroComponent(relativePath: string): AstroComponent {
  const mod = astroModules[relativePath];
  if (!mod) {
    throw new Error(`Missing Astro module in import.meta.glob: ${relativePath}`);
  }
  return mod.default;
}

const PAGES = {
  analysis: {
    es: getAstroComponent('../../src/pages/es/servicios/analisis-facturas.astro'),
    ca: getAstroComponent('../../src/pages/ca/serveis/analisi-factures.astro'),
  },
  capacitors: {
    es: getAstroComponent('../../src/pages/es/servicios/baterias-condensadores.astro'),
    ca: getAstroComponent('../../src/pages/ca/serveis/bateries-condensadors.astro'),
  },
  solar: {
    es: getAstroComponent('../../src/pages/es/servicios/fotovoltaica.astro'),
    ca: getAstroComponent('../../src/pages/ca/serveis/fotovoltaica.astro'),
  },
  partners: {
    es: getAstroComponent('../../src/pages/es/colaboradores.astro'),
    ca: getAstroComponent('../../src/pages/ca/col-laboradors.astro'),
  },
  contact: {
    es: getAstroComponent('../../src/pages/es/contacto.astro'),
    ca: getAstroComponent('../../src/pages/ca/contacte.astro'),
  },
} as const;

const ORIGINAL_SITE_URL = process.env.SITE_URL;
const ORIGINAL_BASE_PATH = process.env.BASE_PATH;

const PROD_ENV = {
  siteUrl: 'https://www.iluroenergia.com',
  basePath: '/',
};

const STAGING_ENV = {
  siteUrl: 'https://org.github.io',
  basePath: '/web_iluroenergia/',
};

async function createContainer(): Promise<AstroContainer> {
  const renderers = await loadRenderers([getContainerRenderer()]);
  return AstroContainer.create({ renderers });
}

function extractJsonLdPayloads(html: string): Record<string, unknown>[] {
  const payloads: Record<string, unknown>[] = [];
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const raw = match[1]?.trim();
    if (raw) {
      payloads.push(JSON.parse(raw) as Record<string, unknown>);
    }
  }
  return payloads;
}

function extractInternalLinks(html: string): string[] {
  const links: string[] = [];
  for (const match of html.matchAll(/\bhref="([^"]+)"/g)) {
    const href = match[1];
    if (
      href &&
      href.startsWith('/') &&
      !href.startsWith('//') &&
      !href.startsWith('/_astro/') &&
      !href.startsWith('/favicon')
    ) {
      links.push(href);
    }
  }
  return links;
}

function expectSingleH1AndMonotonicHeadings(html: string): void {
  const levels = Array.from(html.matchAll(/<h([1-6])\b/g), (match) => Number(match[1]));
  expect(levels.filter((level) => level === 1)).toHaveLength(1);
  expect(levels[0]).toBe(1);
  for (let i = 1; i < levels.length; i++) {
    const current = levels[i]!;
    const previous = levels[i - 1]!;
    expect(current).toBeLessThanOrEqual(previous + 1);
  }
}

function expectUniqueLabeledAsides(html: string, expectedCount: number): void {
  const asideTags = Array.from(html.matchAll(/<aside\b([^>]*)>/g), (match) => match[1] ?? '');
  expect(asideTags).toHaveLength(expectedCount);

  const headingIds = new Set(
    Array.from(html.matchAll(/<h[1-6]\b[^>]*\bid="([^"]+)"/g), (match) => match[1]!),
  );

  const labelledByIds: string[] = [];
  for (const attrs of asideTags) {
    const match = /\baria-labelledby="([^"]+)"/.exec(attrs);
    expect(match?.[1]).toBeTruthy();
    const targetId = match![1]!;
    expect(headingIds.has(targetId)).toBe(true);
    labelledByIds.push(targetId);
  }

  expect(new Set(labelledByIds).size).toBe(labelledByIds.length);
}

afterEach(() => {
  if (ORIGINAL_SITE_URL === undefined) {
    delete process.env.SITE_URL;
  } else {
    process.env.SITE_URL = ORIGINAL_SITE_URL;
  }

  if (ORIGINAL_BASE_PATH === undefined) {
    delete process.env.BASE_PATH;
  } else {
    process.env.BASE_PATH = ORIGINAL_BASE_PATH;
  }
});

describe('Service detail pages (/es/servicios/* and /ca/serveis/*)', () => {
  const serviceCases: readonly {
    key: 'analysis' | 'capacitors' | 'solar';
    lang: Locale;
    defaultProfile: 'pyme' | 'particular';
    defaultTopic: 'factura' | 'reactiva' | 'fotovoltaica';
  }[] = [
    { key: 'analysis', lang: 'es', defaultProfile: 'pyme', defaultTopic: 'factura' },
    { key: 'analysis', lang: 'ca', defaultProfile: 'pyme', defaultTopic: 'factura' },
    { key: 'capacitors', lang: 'es', defaultProfile: 'pyme', defaultTopic: 'reactiva' },
    { key: 'capacitors', lang: 'ca', defaultProfile: 'pyme', defaultTopic: 'reactiva' },
    { key: 'solar', lang: 'es', defaultProfile: 'particular', defaultTopic: 'fotovoltaica' },
    { key: 'solar', lang: 'ca', defaultProfile: 'particular', defaultTopic: 'fotovoltaica' },
  ];

  it.each(serviceCases)(
    'renders $key ($lang) in production with valid headings, SimulationCard, delivery model, Service/FAQ/Breadcrumb JSON-LD, and contextual ContactRouter',
    async ({ key, lang, defaultProfile, defaultTopic }) => {
      process.env.SITE_URL = PROD_ENV.siteUrl;
      process.env.BASE_PATH = PROD_ENV.basePath;

      const container = await createContainer();
      const dict = getDictionary(lang);
      const serviceCopy = dict.servicePages[key];
      const html = await container.renderToString(PAGES[key][lang]);

      expect(html).toContain(`<html lang="${lang}">`);
      expectSingleH1AndMonotonicHeadings(html);
      expectUniqueLabeledAsides(html, 1);

      expect(html).toContain(serviceCopy.title);
      expect(html).toContain(serviceCopy.audienceBadge);
      expect(html).toContain(serviceCopy.deliveryModelTitle);
      expect(html).toContain(serviceCopy.whatWeCheckTitle);
      expect(html).toContain(serviceCopy.whatToSendTitle);

      expect(html).toContain(dict.common.simulationBadge);
      expect(html).toContain(dict.common.simulationDisclaimer);
      expect(html).toContain(serviceCopy.simulation.title);
      expect(html).toContain(serviceCopy.simulation.note);
      expect(html).toContain(dict.common.simulationConceptHeader);
      expect(html).toContain(dict.common.simulationDetailHeader);
      expect(html).toContain('<table');

      const simScrollRegionMatch = /<div\b([^>]*\boverflow-x-auto\b[^>]*)>/.exec(html);
      expect(simScrollRegionMatch).not.toBeNull();
      const simScrollAttrs = simScrollRegionMatch![1]!;
      expect(simScrollAttrs).toContain('tabindex="0"');
      expect(simScrollAttrs).toContain('role="region"');
      expect(simScrollAttrs).toContain(`aria-label="${serviceCopy.simulation.title}"`);

      if (key === 'analysis') {
        expect(html).toContain(dict.aboutPage.modelDirect.badge);
      } else {
        expect(html).toContain(dict.aboutPage.modelPartners.badge);
      }

      expect(html).toContain(serviceCopy.faqs[0]!.question);
      expect(html).toContain(serviceCopy.faqs[0]!.answer);

      const expectedWhatsApp = buildWhatsAppHref({
        lang,
        profile: defaultProfile,
        topic: defaultTopic,
      }).replace(/&/g, '&amp;');
      const expectedMailto = buildMailtoHref({
        lang,
        profile: defaultProfile,
        topic: defaultTopic,
      }).replace(/&/g, '&amp;');
      expect(html).toContain(expectedWhatsApp);
      expect(html).toContain(expectedMailto);

      expect(html).not.toContain('<blockquote');
      expect(html).not.toContain('<form');

      const schemas = extractJsonLdPayloads(html);
      const serviceSchema = schemas.find((item) => item['@type'] === 'Service');
      const faqSchema = schemas.find((item) => item['@type'] === 'FAQPage');
      const breadcrumbSchema = schemas.find((item) => item['@type'] === 'BreadcrumbList');

      expect(serviceSchema).toBeDefined();
      expect(serviceSchema?.name).toBe(serviceCopy.title);
      expect(serviceSchema?.url).toBe(`${PROD_ENV.siteUrl}${ROUTE_MAP[key][lang]}`);
      expect(serviceSchema?.offers).toEqual({
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        availability: 'https://schema.org/InStock',
      });

      expect(faqSchema).toBeDefined();
      expect(faqSchema?.mainEntity).toHaveLength(serviceCopy.faqs.length);

      expect(breadcrumbSchema).toBeDefined();
      expect(breadcrumbSchema?.itemListElement).toHaveLength(3);
    },
  );

  it.each(serviceCases)(
    'prefixes all internal links on $key ($lang) with staging BASE_PATH=/web_iluroenergia/',
    async ({ key, lang }) => {
      process.env.SITE_URL = STAGING_ENV.siteUrl;
      process.env.BASE_PATH = STAGING_ENV.basePath;

      const container = await createContainer();
      const html = await container.renderToString(PAGES[key][lang]);

      expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
      expect(html).toContain(`href="/web_iluroenergia${ROUTE_MAP[key][lang]}" aria-current="page"`);

      const internalLinks = extractInternalLinks(html);
      expect(internalLinks.length).toBeGreaterThan(8);
      for (const href of internalLinks) {
        expect(href.startsWith('/web_iluroenergia/')).toBe(true);
      }
    },
  );
});

describe('Colaboradores / Col·laboradors pages (/es/colaboradores/ and /ca/col-laboradors/)', () => {
  it('renders /es/colaboradores/ with autónomo requirement, 4 commission lines, FAQPage + BreadcrumbList JSON-LD, and collaborator ContactRouter', async () => {
    process.env.SITE_URL = PROD_ENV.siteUrl;
    process.env.BASE_PATH = PROD_ENV.basePath;

    const container = await createContainer();
    const dict = getDictionary('es');
    const html = await container.renderToString(PAGES.partners.es);

    expect(html).toContain('<html lang="es">');
    expectSingleH1AndMonotonicHeadings(html);

    expect(html).toContain(dict.partnersPage.title);
    expect(html).toContain('autónomo');
    expect(html).toContain(dict.partnersPage.requirementBadge);
    expect(html).toContain('Suministros de luz');
    expect(html).toContain('Suministros de gas');
    expect(html).toContain('Baterías de condensadores');
    expect(html).toContain('Instalaciones fotovoltaicas');
    expect(html).toContain(dict.partnersPage.supportItems[0]!);
    expect(html).toContain(dict.partnersPage.faqs[0]!.question);

    const expectedWhatsApp = buildWhatsAppHref({
      lang: 'es',
      profile: 'colaborador',
      topic: 'colaboracion',
    }).replace(/&/g, '&amp;');
    expect(html).toContain(expectedWhatsApp);

    const schemas = extractJsonLdPayloads(html);
    expect(schemas.find((item) => item['@type'] === 'FAQPage')?.mainEntity).toHaveLength(
      dict.partnersPage.faqs.length,
    );
    expect(
      schemas.find((item) => item['@type'] === 'BreadcrumbList')?.itemListElement,
    ).toHaveLength(2);
  });

  it('renders /ca/col-laboradors/ with autònom requirement, 4 commission lines, and staging BASE_PATH prefixing', async () => {
    process.env.SITE_URL = STAGING_ENV.siteUrl;
    process.env.BASE_PATH = STAGING_ENV.basePath;

    const container = await createContainer();
    const dict = getDictionary('ca');
    const html = await container.renderToString(PAGES.partners.ca);

    expect(html).toContain('<html lang="ca">');
    expectSingleH1AndMonotonicHeadings(html);

    expect(html).toContain(dict.partnersPage.title);
    expect(html).toContain('autònom');
    expect(html).toContain('Subministraments de llum');
    expect(html).toContain('Subministraments de gas');
    expect(html).toContain('Bateries de condensadors');
    expect(html).toContain('Instal·lacions fotovoltaiques');

    const expectedWhatsApp = buildWhatsAppHref({
      lang: 'ca',
      profile: 'colaborador',
      topic: 'colaboracion',
    }).replace(/&/g, '&amp;');
    expect(html).toContain(expectedWhatsApp);

    const internalLinks = extractInternalLinks(html);
    for (const href of internalLinks) {
      expect(href.startsWith('/web_iluroenergia/')).toBe(true);
    }
  });
});

describe('Contacto / Contacte pages (/es/contacto/ and /ca/contacte/)', () => {
  it('renders /es/contacto/ with verified contact channels, 30-second checklist, no-forms notice, privacy link, and BreadcrumbList JSON-LD', async () => {
    process.env.SITE_URL = PROD_ENV.siteUrl;
    process.env.BASE_PATH = PROD_ENV.basePath;

    const container = await createContainer();
    const dict = getDictionary('es');
    const html = await container.renderToString(PAGES.contact.es);

    expect(html).toContain('<html lang="es">');
    expectSingleH1AndMonotonicHeadings(html);
    expectUniqueLabeledAsides(html, 2);
    expect(html).not.toContain('<form');

    expect(html).toContain(dict.contactPage.title);
    expect(html).toContain(
      `<dt class="font-semibold text-ink">${dict.contactPage.emailFieldLabel}</dt>`,
    );
    expect(html).toContain(
      `<dt class="font-semibold text-ink">${dict.contactPage.phoneFieldLabel}</dt>`,
    );
    expect(html).not.toContain(
      `<dt class="font-semibold text-ink">${dict.contactRouter.emailLabel}</dt>`,
    );
    expect(html).not.toContain(
      `<dt class="font-semibold text-ink">${dict.contactRouter.phoneLabel}</dt>`,
    );
    expect(html).toContain(SITE_CONFIG.contact.hours);
    expect(html).toContain(SITE_CONFIG.contact.whatsappDisplay);
    expect(html).toContain(SITE_CONFIG.contact.email);
    expect(html).toContain(SITE_CONFIG.contact.landline);
    expect(html).toContain(SITE_CONFIG.contact.address.street);
    expect(html).toContain(SITE_CONFIG.contact.address.city);
    expect(html).toContain(dict.contactPage.checklistTitle);
    expect(html).toContain(dict.contactPage.checklistItems[0]!);
    expect(html).toContain(dict.contactPage.noFormsNotice);
    expect(html).toContain('href="/es/privacidad/"');

    const schemas = extractJsonLdPayloads(html);
    expect(
      schemas.find(
        (item) => Array.isArray(item['@type']) && item['@type'].includes('Organization'),
      ),
    ).toBeDefined();
    expect(
      schemas.find((item) => item['@type'] === 'BreadcrumbList')?.itemListElement,
    ).toHaveLength(2);
  });

  it('renders /ca/contacte/ with verified Catalan copy, privacy link, and staging BASE_PATH prefixing', async () => {
    process.env.SITE_URL = STAGING_ENV.siteUrl;
    process.env.BASE_PATH = STAGING_ENV.basePath;

    const container = await createContainer();
    const dict = getDictionary('ca');
    const html = await container.renderToString(PAGES.contact.ca);

    expect(html).toContain('<html lang="ca">');
    expectSingleH1AndMonotonicHeadings(html);
    expectUniqueLabeledAsides(html, 2);
    expect(html).not.toContain('<form');

    expect(html).toContain(dict.contactPage.title);
    expect(html).toContain(
      `<dt class="font-semibold text-ink">${dict.contactPage.emailFieldLabel}</dt>`,
    );
    expect(html).toContain(
      `<dt class="font-semibold text-ink">${dict.contactPage.phoneFieldLabel}</dt>`,
    );
    expect(html).not.toContain(
      `<dt class="font-semibold text-ink">${dict.contactRouter.emailLabel}</dt>`,
    );
    expect(html).not.toContain(
      `<dt class="font-semibold text-ink">${dict.contactRouter.phoneLabel}</dt>`,
    );
    expect(html).toContain(SITE_CONFIG.contact.hours);
    expect(html).toContain(SITE_CONFIG.contact.whatsappDisplay);
    expect(html).toContain(SITE_CONFIG.contact.email);
    expect(html).toContain(SITE_CONFIG.contact.landline);
    expect(html).toContain(SITE_CONFIG.contact.address.city);
    expect(html).toContain(dict.contactPage.checklistTitle);
    expect(html).toContain(dict.contactPage.noFormsNotice);
    expect(html).toContain('href="/web_iluroenergia/ca/privacitat/"');

    const internalLinks = extractInternalLinks(html);
    for (const href of internalLinks) {
      expect(href.startsWith('/web_iluroenergia/')).toBe(true);
    }
  });
});
