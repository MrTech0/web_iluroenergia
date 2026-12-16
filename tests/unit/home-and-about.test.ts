// @vitest-environment node
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { afterEach, describe, expect, it } from 'vitest';
import { SITE_CONFIG } from '../../src/config/site';
import { getDictionary } from '../../src/i18n/locales';
import { selectLatestWikiPreview, type WikiPreviewArticle } from '../../src/lib/wiki';

type AstroComponent = Parameters<AstroContainer['renderToString']>[0];

const astroModules = import.meta.glob<{ default: AstroComponent }>(
  [
    '../../src/components/sections/*.astro',
    '../../src/pages/es/index.astro',
    '../../src/pages/ca/index.astro',
    '../../src/pages/es/nosotros.astro',
    '../../src/pages/ca/nosaltres.astro',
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

const EsHomePage = getAstroComponent('../../src/pages/es/index.astro');
const CaHomePage = getAstroComponent('../../src/pages/ca/index.astro');
const EsAboutPage = getAstroComponent('../../src/pages/es/nosotros.astro');
const CaAboutPage = getAstroComponent('../../src/pages/ca/nosaltres.astro');
const WikiHighlightsSection = getAstroComponent(
  '../../src/components/sections/WikiHighlightsSection.astro',
);
const DirectContactBanner = getAstroComponent(
  '../../src/components/sections/DirectContactBanner.astro',
);

const ORIGINAL_SITE_URL = process.env.SITE_URL;
const ORIGINAL_BASE_PATH = process.env.BASE_PATH;

const PROD_ENV = {
  siteUrl: 'https://www.iluroenergia.com',
  basePath: '/',
  isProductionDomain: true,
};

const STAGING_ENV = {
  siteUrl: 'https://org.github.io',
  basePath: '/web_iluroenergia/',
  isProductionDomain: false,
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

describe('Home pages (/es/ and /ca/)', () => {
  it('renders /es/ with single h1, #servicios anchor, all core sections, Organization + FAQPage JSON-LD, and zero fake testimonials', async () => {
    process.env.SITE_URL = PROD_ENV.siteUrl;
    process.env.BASE_PATH = PROD_ENV.basePath;

    const container = await createContainer();
    const dict = getDictionary('es');
    const html = await container.renderToString(EsHomePage);

    expect(SITE_CONFIG.features.testimonialsEnabled).toBe(false);
    expect(html).toContain('<html lang="es">');
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain('id="servicios"');
    expect(html).toContain('data-method-diagram');

    expect(html).toContain(dict.hero.title);
    expect(html).toContain(dict.homePricePreview.heading);
    expect(html).toContain('href="/es/precio-hoy/"');
    expect(html).toContain(dict.audienceSplit.pymes.badge);
    expect(html).toContain(dict.audienceSplit.particulares.badge);
    expect(html).toContain(dict.pillars.analysis.title);
    expect(html).toContain(dict.pillars.capacitors.title);
    expect(html).toContain(dict.pillars.solar.title);
    expect(html).toContain('Gestión 100 % propia');
    expect(html).toContain('colaboradores técnicos especializados');
    expect(html).toContain('si te compensa o no');
    expect(html).toContain('gratuito y sin compromiso');
    expect(html).toContain(dict.whyIluro.heading);
    expect(html).toContain(dict.wikiPreview.heading);
    expect(html).toContain('href="/es/wiki/"');
    expect(html).toContain(dict.homeFaq.heading);
    expect(html).toContain(dict.homeFaq.items[0]!.question);
    expect(html).toContain(dict.homeFaq.items[0]!.answer);
    expect(html).toContain(dict.partnersTeaser.requirementHighlight);
    expect(html).toContain(dict.directContactBanner.heading);
    expect(html).toContain(`https://wa.me/${SITE_CONFIG.contact.whatsappDigits}?text=`);
    expect(html).toContain(`mailto:${SITE_CONFIG.contact.email}?subject=`);
    expect(html).toContain(`tel:${SITE_CONFIG.contact.landlineHref}`);
    expect(html).toContain('href="/es/privacidad/"');

    expect(html).not.toContain('<blockquote');
    expect(html).not.toMatch(/testimonios/i);

    const schemas = extractJsonLdPayloads(html);
    const orgSchema = schemas.find(
      (item) =>
        Array.isArray(item['@type']) &&
        item['@type'].includes('Organization') &&
        item['@type'].includes('ProfessionalService'),
    );
    const faqSchema = schemas.find((item) => item['@type'] === 'FAQPage');
    expect(orgSchema).toBeDefined();
    expect(orgSchema?.url).toBe('https://www.iluroenergia.com/');
    expect(faqSchema).toBeDefined();
    expect(faqSchema?.mainEntity).toHaveLength(dict.homeFaq.items.length);
  });

  it('renders /ca/ with single h1, #serveis anchor, staging BASE_PATH prefixes, and Catalan copy', async () => {
    process.env.SITE_URL = STAGING_ENV.siteUrl;
    process.env.BASE_PATH = STAGING_ENV.basePath;

    const container = await createContainer();
    const dict = getDictionary('ca');
    const html = await container.renderToString(CaHomePage);

    expect(html).toContain('<html lang="ca">');
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain('id="serveis"');
    expect(html).toContain('data-method-diagram');

    expect(html).toContain(dict.hero.title);
    expect(html).toContain('Gestió 100 % pròpia');
    expect(html).toContain('col·laboradors tècnics especialitzats');
    expect(html).toContain('si et compensa o no');
    expect(html).toContain('autònom');
    expect(html).toContain(dict.homeFaq.items[0]!.question);
    expect(html).toContain(dict.homeFaq.items[0]!.answer);

    expect(html).toContain('href="/web_iluroenergia/ca/serveis/analisi-factures/"');
    expect(html).toContain('href="/web_iluroenergia/ca/preu-avui/"');
    expect(html).toContain('href="/web_iluroenergia/ca/serveis/bateries-condensadors/"');
    expect(html).toContain('href="/web_iluroenergia/ca/serveis/fotovoltaica/"');
    expect(html).toContain('href="/web_iluroenergia/ca/wiki/"');
    expect(html).toContain('href="/web_iluroenergia/ca/col-laboradors/"');
    expect(html).toContain('href="/web_iluroenergia/ca/privacitat/"');

    const internalLinks = extractInternalLinks(html);
    expect(internalLinks.length).toBeGreaterThan(10);
    for (const href of internalLinks) {
      expect(href.startsWith('/web_iluroenergia/')).toBe(true);
    }

    const schemas = extractJsonLdPayloads(html);
    const orgSchema = schemas.find(
      (item) => Array.isArray(item['@type']) && item['@type'].includes('Organization'),
    );
    const faqSchema = schemas.find((item) => item['@type'] === 'FAQPage');
    expect(orgSchema?.url).toBe('https://org.github.io/web_iluroenergia/');
    expect(faqSchema?.mainEntity).toHaveLength(dict.homeFaq.items.length);
  });
});

describe('Nosotros / Nosaltres pages (/es/nosotros/ and /ca/nosaltres/)', () => {
  it('renders /es/nosotros/ with single h1, breadcrumbs, Mataró roots, delivery model clarity, Organization + BreadcrumbList JSON-LD', async () => {
    process.env.SITE_URL = PROD_ENV.siteUrl;
    process.env.BASE_PATH = PROD_ENV.basePath;

    const container = await createContainer();
    const dict = getDictionary('es');
    const html = await container.renderToString(EsAboutPage);

    expect(html).toContain('<html lang="es">');
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(dict.aboutPage.title);
    expect(html).toContain(`aria-label="${dict.common.breadcrumbLabel}"`);
    expect(html).toContain('href="/es/nosotros/" aria-current="page"');
    const breadcrumbNavMatch = new RegExp(
      `<nav\\b[^>]*aria-label="${dict.common.breadcrumbLabel}"[\\s\\S]*?<\\/nav>`,
    ).exec(html);
    expect(breadcrumbNavMatch).not.toBeNull();
    expect(breadcrumbNavMatch![0]).toContain('min-h-11 min-w-11');
    expect(html).toContain('Mataró');
    expect(html).toContain('toda España');
    expect(html).toContain(dict.aboutPage.modelDirect.badge);
    expect(html).toContain(dict.aboutPage.modelPartners.badge);
    expect(html).toContain(dict.aboutPage.values[0]!.title);
    expect(html).toContain('data-method-diagram');
    expect(html).toContain(dict.aboutPage.ctaHeading);
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<blockquote');

    const schemas = extractJsonLdPayloads(html);
    const orgSchema = schemas.find(
      (item) => Array.isArray(item['@type']) && item['@type'].includes('Organization'),
    );
    const breadcrumbSchema = schemas.find((item) => item['@type'] === 'BreadcrumbList');
    expect(orgSchema).toBeDefined();
    expect(breadcrumbSchema).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: dict.common.homeBreadcrumbLabel,
          item: 'https://www.iluroenergia.com/es/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: dict.nav.about,
          item: 'https://www.iluroenergia.com/es/nosotros/',
        },
      ],
    });
  });

  it('renders /ca/nosaltres/ with staging BASE_PATH links and Catalan BreadcrumbList schema', async () => {
    process.env.SITE_URL = STAGING_ENV.siteUrl;
    process.env.BASE_PATH = STAGING_ENV.basePath;

    const container = await createContainer();
    const dict = getDictionary('ca');
    const html = await container.renderToString(CaAboutPage);

    expect(html).toContain('<html lang="ca">');
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(dict.aboutPage.title);
    expect(html).toContain('href="/web_iluroenergia/ca/"');
    expect(html).toContain('href="/web_iluroenergia/ca/nosaltres/" aria-current="page"');
    const breadcrumbNavMatch = new RegExp(
      `<nav\\b[^>]*aria-label="${dict.common.breadcrumbLabel}"[\\s\\S]*?<\\/nav>`,
    ).exec(html);
    expect(breadcrumbNavMatch).not.toBeNull();
    expect(breadcrumbNavMatch![0]).toContain('min-h-11 min-w-11');
    expect(html).toContain('100 % execució pròpia');
    expect(html).toContain('Col·laboradors tècnics especialitzats');
    expect(html).toContain('Mataró');
    expect(html).toContain('tota Espanya');

    const internalLinks = extractInternalLinks(html);
    for (const href of internalLinks) {
      expect(href.startsWith('/web_iluroenergia/')).toBe(true);
    }

    const schemas = extractJsonLdPayloads(html);
    const breadcrumbSchema = schemas.find((item) => item['@type'] === 'BreadcrumbList');
    expect(breadcrumbSchema).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: dict.common.homeBreadcrumbLabel,
          item: 'https://org.github.io/web_iluroenergia/ca/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: dict.nav.about,
          item: 'https://org.github.io/web_iluroenergia/ca/nosaltres/',
        },
      ],
    });
  });
});

describe('WikiHighlightsSection & DirectContactBanner helpers', () => {
  it('sorts and caps Wiki articles at 3 and renders localized article cards cleanly when populated', async () => {
    const sampleEntries = [
      {
        data: {
          lang: 'es' as const,
          slug: 'articulo-antiguo',
          title: 'Artículo antiguo',
          description: 'Descripción antigua.',
          category: 'mercado' as const,
          audience: 'todos' as const,
          readingTimeMinutes: 4,
          publishedAt: '2026-01-01',
          updatedAt: '2026-01-02',
        },
      },
      {
        data: {
          lang: 'es' as const,
          slug: 'entender-factura-luz',
          title: 'Cómo entender tu factura de la luz',
          description: 'Potencia, energía e impuestos explicados.',
          category: 'facturas' as const,
          audience: 'todos' as const,
          readingTimeMinutes: 5,
          publishedAt: '2026-02-01',
          updatedAt: '2026-02-10',
        },
      },
      {
        data: {
          lang: 'es' as const,
          slug: 'energia-reactiva',
          title: 'Energía reactiva y baterías',
          description: 'Cómo evitar recargos en tu empresa.',
          category: 'reactiva' as const,
          audience: 'pymes' as const,
          readingTimeMinutes: 4,
          publishedAt: '2026-02-05',
          updatedAt: '2026-02-15',
        },
      },
      {
        data: {
          lang: 'es' as const,
          slug: 'rentabilidad-solar',
          title: 'Cuándo compensa instalar solar',
          description: 'Criterios reales antes de invertir.',
          category: 'solar' as const,
          audience: 'particulares' as const,
          readingTimeMinutes: 6,
          publishedAt: '2026-02-08',
          updatedAt: '2026-02-20',
        },
      },
    ];

    const latest: WikiPreviewArticle[] = selectLatestWikiPreview(sampleEntries, 3);
    expect(latest.map((item) => item.slug)).toEqual([
      'rentabilidad-solar',
      'energia-reactiva',
      'entender-factura-luz',
    ]);

    const container = await createContainer();
    const html = await container.renderToString(WikiHighlightsSection, {
      props: {
        lang: 'es',
        articles: latest,
        buildEnv: STAGING_ENV,
      },
    });

    expect(html).toContain('href="/web_iluroenergia/es/wiki/"');
    expect(html).toContain('href="/web_iluroenergia/es/wiki/rentabilidad-solar/"');
    expect(html).toContain('href="/web_iluroenergia/es/wiki/energia-reactiva/"');
    expect(html).toContain('href="/web_iluroenergia/es/wiki/entender-factura-luz/"');
    expect(html).not.toContain('articulo-antiguo');
  });

  it('supports custom heading/topic defaults in DirectContactBanner without skipping heading levels', async () => {
    const container = await createContainer();
    const html = await container.renderToString(DirectContactBanner, {
      props: {
        lang: 'ca',
        heading: 'Vols revisar el teu estudi solar?',
        description: 'Escriu-nos per WhatsApp o correu.',
        defaultProfile: 'particular',
        defaultTopic: 'fotovoltaica',
        buildEnv: STAGING_ENV,
      },
    });

    expect(html).toContain('<h2');
    expect(html).toContain('Vols revisar el teu estudi solar?');
    expect(html).toContain('<h3');
    expect(html).toContain('href="/web_iluroenergia/ca/privacitat/"');
  });
});
