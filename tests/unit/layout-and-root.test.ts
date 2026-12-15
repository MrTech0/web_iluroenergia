// @vitest-environment node
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import type { AstroIntegration } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SITE_CONFIG } from '../../src/config/site';
import { LANG_STORAGE_KEY } from '../../src/i18n/detect-language';
import { getDictionary } from '../../src/i18n/locales';
import { ROUTE_MAP } from '../../src/i18n/routes';
import {
  normalizeCanonicalRoute,
  normalizeRouteWithTrailingSlash,
  resolveAlternateHref,
  stripBasePrefix,
} from '../../src/lib/seo';

type AstroComponent = Parameters<AstroContainer['renderToString']>[0];

const astroModules = import.meta.glob<{ default: AstroComponent }>(
  [
    '../../src/components/layout/*.astro',
    '../../src/layouts/BaseLayout.astro',
    '../../src/pages/index.astro',
    '../../src/pages/404.astro',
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

const Footer = getAstroComponent('../../src/components/layout/Footer.astro');
const Header = getAstroComponent('../../src/components/layout/Header.astro');
const SEOHead = getAstroComponent('../../src/components/layout/SEOHead.astro');
const SkipLink = getAstroComponent('../../src/components/layout/SkipLink.astro');
const BaseLayout = getAstroComponent('../../src/layouts/BaseLayout.astro');
const NotFoundPage = getAstroComponent('../../src/pages/404.astro');
const RootPage = getAstroComponent('../../src/pages/index.astro');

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

function restoreEnv(): void {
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
}

afterEach(() => {
  restoreEnv();
});

describe('SEOHead.astro', () => {
  it('emits indexable metadata, canonical, hreflang, favicon, OG tags, and safe JSON-LD in production', async () => {
    const container = await createContainer();
    const html = await container.renderToString(SEOHead, {
      props: {
        lang: 'es',
        pageKey: 'analysis',
        title: 'Análisis de facturas | Iluro Energía',
        description: 'Estudio gratuito de facturas.',
        canonicalPath: ROUTE_MAP.analysis.es,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: 'Análisis </script><script>alert(1)</script>',
          },
        ],
        buildEnv: PROD_ENV,
      },
    });

    expect(html).toContain('<title>Análisis de facturas | Iluro Energía</title>');
    expect(html).toContain('<meta name="description" content="Estudio gratuito de facturas.">');
    expect(html).toContain('<meta name="robots" content="index, follow">');
    expect(html).toContain(
      '<link rel="canonical" href="https://www.iluroenergia.com/es/servicios/analisis-facturas/">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="es-ES" href="https://www.iluroenergia.com/es/servicios/analisis-facturas/">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="ca" href="https://www.iluroenergia.com/ca/serveis/analisi-factures/">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="x-default" href="https://www.iluroenergia.com/es/servicios/analisis-facturas/">',
    );
    expect(html).toContain('<link rel="icon" type="image/svg+xml" href="/favicon.svg">');
    expect(html).toContain('<meta property="og:locale" content="es_ES">');
    expect(html).toContain('<meta property="og:locale:alternate" content="ca_ES">');
    expect(html).toContain('<script type="application/ld+json">');
    expect(html).toContain('\\u003c/script>');
    expect(html).not.toContain('</script><script>alert(1)</script>');
  });

  it('forces noindex, nofollow on staging targets and prefixes all URLs with BASE_PATH', async () => {
    const container = await createContainer();
    const html = await container.renderToString(SEOHead, {
      props: {
        lang: 'ca',
        pageKey: 'capacitors',
        title: 'Bateries | Iluro Energía',
        description: 'Estudi inicial gratuït.',
        canonicalPath: ROUTE_MAP.capacitors.ca,
        noindex: false,
        buildEnv: STAGING_ENV,
      },
    });

    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(html).toContain(
      '<link rel="canonical" href="https://org.github.io/web_iluroenergia/ca/serveis/bateries-condensadors/">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="es-ES" href="https://org.github.io/web_iluroenergia/es/servicios/baterias-condensadores/">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="ca" href="https://org.github.io/web_iluroenergia/ca/serveis/bateries-condensadors/">',
    );
    expect(html).toContain(
      '<link rel="icon" type="image/svg+xml" href="/web_iluroenergia/favicon.svg">',
    );
  });

  it('uses normalized alternatePaths over pageKey for dynamic Wiki article hreflang links', async () => {
    const container = await createContainer();
    const html = await container.renderToString(SEOHead, {
      props: {
        lang: 'es',
        pageKey: 'wiki',
        title: 'Qué es el CUPS | Iluro Energía',
        description: 'Guía sobre el código CUPS.',
        canonicalPath: '/es/wiki/codigo-cups-datos-estudio',
        alternatePaths: {
          es: '/es/wiki/codigo-cups-datos-estudio',
          ca: 'ca/wiki/codi-cups-dades-estudi',
        },
        ogType: 'article',
        buildEnv: STAGING_ENV,
      },
    });

    expect(html).toContain(
      '<link rel="canonical" href="https://org.github.io/web_iluroenergia/es/wiki/codigo-cups-datos-estudio/">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="es-ES" href="https://org.github.io/web_iluroenergia/es/wiki/codigo-cups-datos-estudio/">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="ca" href="https://org.github.io/web_iluroenergia/ca/wiki/codi-cups-dades-estudi/">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="x-default" href="https://org.github.io/web_iluroenergia/es/wiki/codigo-cups-datos-estudio/">',
    );
    expect(html).toContain('<meta property="og:type" content="article">');
  });
});

describe('SkipLink.astro, Header.astro, Footer.astro, and BaseLayout.astro', () => {
  it('renders an accessible SkipLink pointing to #main-content', async () => {
    const container = await createContainer();
    const dict = getDictionary('es');
    const html = await container.renderToString(SkipLink, {
      props: { label: dict.common.skipToContent },
    });

    expect(html).toContain('href="#main-content"');
    expect(html).toContain(dict.common.skipToContent);
    expect(html).toContain('min-h-11');
  });

  it('renders Header with WCAG 2.2 AA target sizes, aria-current="page", LanguageSwitcher, CTA, and MobileNavSheet', async () => {
    const container = await createContainer();
    const dict = getDictionary('ca');
    const html = await container.renderToString(Header, {
      props: {
        lang: 'ca',
        pageKey: 'partners',
        buildEnv: STAGING_ENV,
      },
    });

    expect(html).toContain('href="/web_iluroenergia/ca/col-laboradors/" aria-current="page"');
    expect(html).toContain(`aria-label="${dict.common.mainNavLabel}"`);
    expect(html).toContain('href="/web_iluroenergia/es/colaboradores/"');
    expect(html).toContain('href="/web_iluroenergia/ca/contacte/"');
    expect(html).toContain(dict.nav.primaryCta);
    expect(html).toContain(dict.common.menuOpenLabel);
    expect(html).toContain('min-h-11');
  });

  it('renders Footer with consistent contact channels, services, company links, all 4 legal links, and zero-cookies notice', async () => {
    const container = await createContainer();
    const dict = getDictionary('es');
    const html = await container.renderToString(Footer, {
      props: {
        lang: 'es',
        buildEnv: STAGING_ENV,
      },
    });

    expect(html).toContain(SITE_CONFIG.contact.email);
    expect(html).toContain(SITE_CONFIG.contact.whatsappDisplay);
    expect(html).toContain(`https://wa.me/${SITE_CONFIG.contact.whatsappDigits}`);
    expect(html).toContain(SITE_CONFIG.contact.landline);
    expect(html).toContain(`tel:${SITE_CONFIG.contact.landlineHref}`);
    expect(html).toContain(SITE_CONFIG.contact.hours);
    expect(html).toContain(SITE_CONFIG.contact.address.city);

    expect(html).toContain('/web_iluroenergia/es/servicios/analisis-facturas/');
    expect(html).toContain('/web_iluroenergia/es/servicios/baterias-condensadores/');
    expect(html).toContain('/web_iluroenergia/es/servicios/fotovoltaica/');
    expect(html).toContain('/web_iluroenergia/es/nosotros/');
    expect(html).toContain('/web_iluroenergia/es/wiki/');
    expect(html).toContain('/web_iluroenergia/es/colaboradores/');
    expect(html).toContain('/web_iluroenergia/es/contacto/');

    expect(html).toContain('/web_iluroenergia/es/aviso-legal/');
    expect(html).toContain('/web_iluroenergia/es/privacidad/');
    expect(html).toContain('/web_iluroenergia/es/cookies/');
    expect(html).toContain('/web_iluroenergia/es/accesibilidad/');
    expect(html).toContain(dict.footer.noCookiesStatement);
  });

  it('renders BaseLayout with semantic landmarks, dynamic Wiki alternates, and optional ClientRouter', async () => {
    const container = await createContainer();
    const htmlWithRouter = await container.renderToString(BaseLayout, {
      props: {
        lang: 'es',
        title: 'Guía CUPS | Iluro Energía',
        description: 'Artículo educativo.',
        canonicalPath: '/es/wiki/codigo-cups-datos-estudio/',
        alternatePaths: {
          es: '/es/wiki/codigo-cups-datos-estudio/',
          ca: '/ca/wiki/codi-cups-dades-estudi/',
        },
        buildEnv: PROD_ENV,
      },
      slots: {
        default: '<article><h1>Código CUPS</h1></article>',
      },
    });

    expect(htmlWithRouter).toContain('<html lang="es">');
    expect(htmlWithRouter).toContain('<main id="main-content" tabindex="-1"');
    expect(htmlWithRouter).toContain('astro-view-transitions-enabled');
    expect(htmlWithRouter).toContain('href="/ca/wiki/codi-cups-dades-estudi/"');
    expect(htmlWithRouter).toContain('<h1>Código CUPS</h1>');

    const htmlWithoutRouter = await container.renderToString(BaseLayout, {
      props: {
        lang: 'ca',
        pageKey: 'home',
        title: 'Inici | Iluro Energía',
        description: 'Consultoria energètica.',
        canonicalPath: ROUTE_MAP.home.ca,
        enableClientRouter: false,
        buildEnv: PROD_ENV,
      },
      slots: {
        default: '<h1>Benvinguts</h1>',
      },
    });

    expect(htmlWithoutRouter).toContain('<html lang="ca">');
    expect(htmlWithoutRouter).not.toContain('astro-view-transitions-enabled');
  });
});

describe('Root detector (src/pages/index.astro) and bilingual 404 (src/pages/404.astro)', () => {
  it('renders root index.astro with synchronous <head> redirect, canonical /es/, and full crawlable overview in production', async () => {
    process.env.SITE_URL = 'https://www.iluroenergia.com';
    process.env.BASE_PATH = '/';

    const container = await createContainer();
    const dict = getDictionary('es');
    const html = await container.renderToString(RootPage);

    expect(html).toContain('<html lang="es">');
    expect(html).toContain('<meta name="robots" content="index, follow">');
    expect(html).toContain('<link rel="canonical" href="https://www.iluroenergia.com/es/">');
    expect(html).not.toContain('astro-view-transitions-enabled');

    const headHtml = html.split('</head>', 1)[0] ?? '';
    expect(headHtml).toContain('<script>');
    expect(headHtml).toContain(LANG_STORAGE_KEY);
    expect(headHtml).toContain('window.location.replace');
    expect(headHtml).toContain('"/ca/"');
    expect(headHtml).toContain('"/es/"');

    expect(html).toContain(dict.hero.title);
    expect(html).toContain(dict.pillars.analysis.title);
    expect(html).toContain(dict.pillars.capacitors.title);
    expect(html).toContain(dict.pillars.solar.title);
    expect(html).toContain(dict.rootFallback.spanishLinkLabel);
    expect(html).toContain(dict.rootFallback.catalanLinkLabel);
    expect(html).toContain('href="/es/"');
    expect(html).toContain('href="/ca/"');
    expect(html).toContain(SITE_CONFIG.contact.email);
    expect(html).toContain(SITE_CONFIG.contact.whatsappDisplay);
    expect(html).toContain(SITE_CONFIG.contact.landline);
  });

  it('renders root index.astro with staging BASE_PATH and noindex, nofollow', async () => {
    process.env.SITE_URL = 'https://org.github.io';
    process.env.BASE_PATH = '/web_iluroenergia/';

    const container = await createContainer();
    const html = await container.renderToString(RootPage);

    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(html).toContain(
      '<link rel="canonical" href="https://org.github.io/web_iluroenergia/es/">',
    );
    expect(html).toContain('"/web_iluroenergia/ca/"');
    expect(html).toContain('"/web_iluroenergia/es/"');
    expect(html).toContain('href="/web_iluroenergia/es/"');
    expect(html).toContain('href="/web_iluroenergia/ca/"');
    expect(html).toContain('href="/web_iluroenergia/favicon.svg"');
  });

  it('renders bilingual 404.astro with noindex, disabled ClientRouter, and base-prefixed es/ca recovery links', async () => {
    process.env.SITE_URL = 'https://org.github.io';
    process.env.BASE_PATH = '/web_iluroenergia/';

    const container = await createContainer();
    const esDict = getDictionary('es');
    const caDict = getDictionary('ca');
    const html = await container.renderToString(NotFoundPage);

    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(html).not.toContain('astro-view-transitions-enabled');
    expect(html).toContain('Página no encontrada');
    expect(html).toContain('Web renovada');
    expect(html).toContain('Pàgina no trobada');
    expect(html).toContain('Web renovat');
    expect(html).toContain('lang="ca"');
    expect(html).toContain('href="/web_iluroenergia/favicon.svg"');

    expect(html).toContain(`href="/web_iluroenergia/es/"`);
    expect(html).toContain(`href="/web_iluroenergia/es/servicios/analisis-facturas/"`);
    expect(html).toContain(`href="/web_iluroenergia/es/wiki/"`);
    expect(html).toContain(`href="/web_iluroenergia/es/contacto/"`);
    expect(html).toContain(esDict.notFound.homeCta);

    expect(html).toContain(`href="/web_iluroenergia/ca/"`);
    expect(html).toContain(`href="/web_iluroenergia/ca/serveis/analisi-factures/"`);
    expect(html).toContain(`href="/web_iluroenergia/ca/wiki/"`);
    expect(html).toContain(`href="/web_iluroenergia/ca/contacte/"`);
    expect(html).toContain(caDict.notFound.homeCta);
  });
});

function isCnameIntegration(item: unknown): item is AstroIntegration {
  return (
    typeof item === 'object' &&
    item !== null &&
    !Array.isArray(item) &&
    'name' in item &&
    item.name === 'iluro-conditional-cname'
  );
}

describe('conditional CNAME integration in astro.config.mjs', () => {
  it('emits CNAME only on production domain and omits it on staging BASE_PATH', async () => {
    const prodDir = await mkdtemp(path.join(tmpdir(), 'iluro-cname-prod-'));
    const stagingDir = await mkdtemp(path.join(tmpdir(), 'iluro-cname-staging-'));

    try {
      process.env.SITE_URL = 'https://www.iluroenergia.com';
      process.env.BASE_PATH = '/';
      vi.resetModules();
      const { default: prodConfig } = await import('../../astro.config.mjs');
      const prodCnameIntegration = prodConfig.integrations?.find(isCnameIntegration);
      expect(prodCnameIntegration).toBeDefined();
      await prodCnameIntegration?.hooks?.['astro:build:done']?.({
        dir: pathToFileURL(`${prodDir}${path.sep}`),
        pages: [],
        assets: new Map(),
        collections: new Map() as never,
        logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } as never,
      });
      expect(existsSync(path.join(prodDir, 'CNAME'))).toBe(true);
      expect(await readFile(path.join(prodDir, 'CNAME'), 'utf8')).toBe('www.iluroenergia.com\n');

      process.env.SITE_URL = 'https://org.github.io';
      process.env.BASE_PATH = '/web_iluroenergia/';
      vi.resetModules();
      const { default: stagingConfig } = await import('../../astro.config.mjs');
      const stagingCnameIntegration = stagingConfig.integrations?.find(isCnameIntegration);
      expect(stagingCnameIntegration).toBeDefined();
      await stagingCnameIntegration?.hooks?.['astro:build:done']?.({
        dir: pathToFileURL(`${stagingDir}${path.sep}`),
        pages: [],
        assets: new Map(),
        collections: new Map() as never,
        logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } as never,
      });
      expect(existsSync(path.join(stagingDir, 'CNAME'))).toBe(false);
    } finally {
      await rm(prodDir, { recursive: true, force: true });
      await rm(stagingDir, { recursive: true, force: true });
    }
  });
});

describe('src/lib/seo.ts helpers', () => {
  it('strips staging basePath cleanly and normalizes route vs file paths', () => {
    expect(stripBasePrefix('/web_iluroenergia', '/web_iluroenergia/')).toBe('/');
    expect(stripBasePrefix('/web_iluroenergia/', '/web_iluroenergia/')).toBe('/');
    expect(stripBasePrefix('/web_iluroenergia/es/wiki/cups', '/web_iluroenergia/')).toBe(
      '/es/wiki/cups',
    );
    expect(
      normalizeRouteWithTrailingSlash('/web_iluroenergia/es/wiki/cups', '/web_iluroenergia/'),
    ).toBe('/es/wiki/cups/');
    expect(normalizeCanonicalRoute('/404.html', '/')).toBe('/404.html');
    expect(normalizeCanonicalRoute('/sitemap-index.xml', '/')).toBe('/sitemap-index.xml');
    expect(normalizeCanonicalRoute('/llms.txt', '/')).toBe('/llms.txt');
    expect(normalizeCanonicalRoute('/manifest.json', '/')).toBe('/manifest.json');
    expect(normalizeCanonicalRoute('/es/wiki/tarifa-2.0td', '/')).toBe('/es/wiki/tarifa-2.0td/');
    expect(normalizeCanonicalRoute('/es/contacto', '/')).toBe('/es/contacto/');
  });

  it('resolves alternate href across alternatePaths, pageKey, wikiAlternates, and fallback home', () => {
    expect(
      resolveAlternateHref({
        lang: 'es',
        alternatePaths: { es: '/es/wiki/cups', ca: '/ca/wiki/codi-cups' },
        pathname: '/web_iluroenergia/es/wiki/cups/',
        basePath: '/web_iluroenergia/',
      }),
    ).toBe('/web_iluroenergia/ca/wiki/codi-cups/');

    expect(
      resolveAlternateHref({
        lang: 'ca',
        pathname: '/web_iluroenergia/ca/wiki/codi-cups/',
        basePath: '/web_iluroenergia/',
        wikiAlternates: {
          cups: { es: '/es/wiki/cups/', ca: '/ca/wiki/codi-cups/' },
        },
      }),
    ).toBe('/web_iluroenergia/es/wiki/cups/');

    expect(
      resolveAlternateHref({
        lang: 'es',
        pathname: '/404.html',
        basePath: '/web_iluroenergia/',
      }),
    ).toBe('/web_iluroenergia/ca/');
  });
});
