// @vitest-environment node
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { afterEach, describe, expect, it } from 'vitest';
import { SITE_CONFIG } from '../../src/config/site';
import { LANG_STORAGE_KEY } from '../../src/i18n/detect-language';
import { getDictionary } from '../../src/i18n/locales';
import { ROUTE_MAP, type Locale } from '../../src/i18n/routes';
import { buildTelHref } from '../../src/lib/contact-links';

type AstroComponent = Parameters<AstroContainer['renderToString']>[0];
type LegalPageKey = 'legal' | 'privacy' | 'cookies' | 'accessibility';

const astroModules = import.meta.glob<{ default: AstroComponent }>(
  [
    '../../src/pages/es/aviso-legal.astro',
    '../../src/pages/ca/avis-legal.astro',
    '../../src/pages/es/privacidad.astro',
    '../../src/pages/ca/privacitat.astro',
    '../../src/pages/es/cookies.astro',
    '../../src/pages/ca/galetes.astro',
    '../../src/pages/es/accesibilidad.astro',
    '../../src/pages/ca/accessibilitat.astro',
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

const LEGAL_PAGE_PATHS: Record<LegalPageKey, Record<Locale, string>> = {
  legal: {
    es: '../../src/pages/es/aviso-legal.astro',
    ca: '../../src/pages/ca/avis-legal.astro',
  },
  privacy: {
    es: '../../src/pages/es/privacidad.astro',
    ca: '../../src/pages/ca/privacitat.astro',
  },
  cookies: {
    es: '../../src/pages/es/cookies.astro',
    ca: '../../src/pages/ca/galetes.astro',
  },
  accessibility: {
    es: '../../src/pages/es/accesibilidad.astro',
    ca: '../../src/pages/ca/accessibilitat.astro',
  },
};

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

function extractHeadingText(fragment: string): string {
  let plain = '';
  let insideTag = false;
  for (const ch of fragment) {
    if (ch === '<') {
      insideTag = true;
    } else if (ch === '>') {
      insideTag = false;
    } else if (!insideTag) {
      plain += ch;
    }
  }
  return plain.trim();
}

function expectUniqueLegalLandmarksAndSidebarOutline(
  html: string,
  opts: { pageKey: LegalPageKey; lang: Locale; expectedAsideLabel: string },
): void {
  const headingTextById = new Map<string, string>();
  for (const match of html.matchAll(/<h[1-6]\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h[1-6]>/g)) {
    headingTextById.set(match[1]!, extractHeadingText(match[2]!));
  }

  const asideMatches = Array.from(html.matchAll(/<aside\b([^>]*)>([\s\S]*?)<\/aside>/g));
  expect(asideMatches).toHaveLength(1);
  const asideAttrs = asideMatches[0]![1] ?? '';
  const asideBody = asideMatches[0]![2] ?? '';

  const asideAriaLabel = /\baria-label="([^"]+)"/.exec(asideAttrs)?.[1];
  expect(asideAriaLabel).toBe(opts.expectedAsideLabel);

  // Sidebar cards must expose sibling <h2> headings (no <h3> in aside).
  const asideHeadings = Array.from(asideBody.matchAll(/<h([1-6])\b/g), (match) => Number(match[1]));
  expect(asideHeadings).toEqual([2, 2]);

  // Sidebar cross-links list is wrapped in <nav aria-labelledby="legal-aside-...">
  const expectedAsideHeadingId = `legal-aside-${opts.pageKey}-${opts.lang}`;
  expect(headingTextById.has(expectedAsideHeadingId)).toBe(true);
  expect(asideBody).toContain(`<nav aria-labelledby="${expectedAsideHeadingId}"`);

  // Every <nav> across the entire page must have a unique accessible name distinct from <aside>.
  const navLabels: string[] = [];
  for (const match of html.matchAll(/<nav\b([^>]*)>/g)) {
    const attrs = match[1] ?? '';
    const ariaLabel = /\baria-label="([^"]+)"/.exec(attrs)?.[1];
    const labelledBy = /\baria-labelledby="([^"]+)"/.exec(attrs)?.[1];
    const resolvedName = ariaLabel ?? (labelledBy ? headingTextById.get(labelledBy) : undefined);
    expect(resolvedName).toBeTruthy();
    expect(resolvedName).not.toBe(asideAriaLabel);
    navLabels.push(resolvedName!);
  }
  expect(new Set(navLabels).size).toBe(navLabels.length);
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

describe('Legal & accessibility pages (/es/* and /ca/*)', () => {
  const allCases: readonly { pageKey: LegalPageKey; lang: Locale }[] = [
    { pageKey: 'legal', lang: 'es' },
    { pageKey: 'legal', lang: 'ca' },
    { pageKey: 'privacy', lang: 'es' },
    { pageKey: 'privacy', lang: 'ca' },
    { pageKey: 'cookies', lang: 'es' },
    { pageKey: 'cookies', lang: 'ca' },
    { pageKey: 'accessibility', lang: 'es' },
    { pageKey: 'accessibility', lang: 'ca' },
  ];

  it.each(allCases)(
    'renders $pageKey ($lang) in production with semantic structure, single h1, monotonic headings, labeled aside, <dl>, BreadcrumbList JSON-LD, and zero forms',
    async ({ pageKey, lang }) => {
      process.env.SITE_URL = PROD_ENV.siteUrl;
      process.env.BASE_PATH = PROD_ENV.basePath;

      const container = await createContainer();
      const dict = getDictionary(lang);
      const Component = getAstroComponent(LEGAL_PAGE_PATHS[pageKey][lang]);
      const html = await container.renderToString(Component);

      expect(html).toContain(`<html lang="${lang}">`);
      expectSingleH1AndMonotonicHeadings(html);
      expectUniqueLegalLandmarksAndSidebarOutline(html, {
        pageKey,
        lang,
        expectedAsideLabel: dict.legalPages.sidebarLandmarkLabel,
      });
      expect(html).toContain('<dl');
      expect(html).not.toContain('<form');
      expect(html).not.toContain('<blockquote');

      const headerCopy =
        pageKey === 'legal'
          ? dict.legalPages.legal
          : pageKey === 'privacy'
            ? dict.legalPages.privacy
            : pageKey === 'cookies'
              ? dict.legalPages.cookies
              : dict.legalPages.accessibility;

      expect(html).toContain(headerCopy.eyebrow);
      expect(html).toContain(headerCopy.title);
      expect(html).toContain(headerCopy.lead);
      expect(html).toContain(dict.legalPages.lastUpdatedLabel);

      expect(html).toContain(
        `<link rel="canonical" href="${PROD_ENV.siteUrl}${ROUTE_MAP[pageKey][lang]}">`,
      );
      expect(html).toContain(
        `<link rel="alternate" hreflang="es-ES" href="${PROD_ENV.siteUrl}${ROUTE_MAP[pageKey].es}">`,
      );
      expect(html).toContain(
        `<link rel="alternate" hreflang="ca" href="${PROD_ENV.siteUrl}${ROUTE_MAP[pageKey].ca}">`,
      );
      expect(html).toContain(
        `<link rel="alternate" hreflang="x-default" href="${PROD_ENV.siteUrl}${ROUTE_MAP[pageKey].es}">`,
      );

      const schemas = extractJsonLdPayloads(html);
      const orgSchema = schemas.find(
        (item) =>
          Array.isArray(item['@type']) &&
          item['@type'].includes('Organization') &&
          item['@type'].includes('ProfessionalService'),
      );
      const breadcrumbSchema = schemas.find((item) => item['@type'] === 'BreadcrumbList');

      expect(orgSchema).toBeDefined();
      expect(breadcrumbSchema).toBeDefined();
      const items = breadcrumbSchema?.itemListElement as Array<{ item?: string }> | undefined;
      expect(items).toHaveLength(2);
      expect(items?.[1]?.item).toBe(`${PROD_ENV.siteUrl}${ROUTE_MAP[pageKey][lang]}`);

      const internalLinks = extractInternalLinks(html);
      expect(internalLinks.length).toBeGreaterThan(0);
      for (const href of internalLinks) {
        expect(href.startsWith('/es/') || href.startsWith('/ca/')).toBe(true);
      }
    },
  );

  it.each(allCases)(
    'prefixes all internal links with staging BASE_PATH on $pageKey ($lang)',
    async ({ pageKey, lang }) => {
      process.env.SITE_URL = STAGING_ENV.siteUrl;
      process.env.BASE_PATH = STAGING_ENV.basePath;

      const container = await createContainer();
      const Component = getAstroComponent(LEGAL_PAGE_PATHS[pageKey][lang]);
      const html = await container.renderToString(Component);

      const internalLinks = extractInternalLinks(html);
      expect(internalLinks.length).toBeGreaterThan(0);
      for (const href of internalLinks) {
        expect(href.startsWith('/web_iluroenergia/')).toBe(true);
      }
    },
  );

  it.each(['es', 'ca'] as const)(
    'Aviso Legal (%s) shows SITE_CONFIG entity details, confirmed CIF B02941060, confirmed Registry details without pending banner, and Wiki informational disclaimer',
    async (lang) => {
      process.env.SITE_URL = PROD_ENV.siteUrl;
      process.env.BASE_PATH = PROD_ENV.basePath;

      const container = await createContainer();
      const dict = getDictionary(lang);
      const html = await container.renderToString(getAstroComponent(LEGAL_PAGE_PATHS.legal[lang]));

      expect(html).toContain('LSSI-CE');
      expect(html).toContain(SITE_CONFIG.legal.entityName);
      expect(html).toContain('B02941060');
      expect(html).toContain(SITE_CONFIG.legal.registryDisplay[lang]);
      expect(html).not.toContain(dict.legalPages.pendingNotice);
      expect(html).toContain(SITE_CONFIG.contact.email);
      expect(html).toContain(SITE_CONFIG.contact.address.street);
      expect(html).toContain('Wiki');
    },
  );

  it.each(['es', 'ca'] as const)(
    'Privacidad (%s) covers RGPD/LOPDGDD, confirmed CIF B02941060 without pending banner, CUPS bill data, WhatsApp notice, technical collaborators, ARSOPL rights, and AEPD',
    async (lang) => {
      process.env.SITE_URL = PROD_ENV.siteUrl;
      process.env.BASE_PATH = PROD_ENV.basePath;

      const container = await createContainer();
      const dict = getDictionary(lang);
      const html = await container.renderToString(
        getAstroComponent(LEGAL_PAGE_PATHS.privacy[lang]),
      );

      expect(html).toContain(SITE_CONFIG.legal.entityName);
      expect(html).toContain('B02941060');
      expect(html).not.toContain(dict.legalPages.pendingNotice);
      expect(html).toContain('RGPD');
      expect(html).toContain('LOPDGDD');
      expect(html).toContain('CUPS');
      expect(html).toContain('WhatsApp');
      expect(html).toContain('ARSOPL');
      expect(html).toContain('AEPD');
      expect(html).toMatch(/aut[oóò]nom/i);
      expect(html).toMatch(/col(?:·?l)?aborador(?:es|s)? t[eéè]cnic/i);
    },
  );

  it.each(['es', 'ca'] as const)(
    'Cookies (%s) declares zero tracking/analytics cookies and explains exempted LANG_STORAGE_KEY (iluro_lang)',
    async (lang) => {
      process.env.SITE_URL = PROD_ENV.siteUrl;
      process.env.BASE_PATH = PROD_ENV.basePath;

      const container = await createContainer();
      const dict = getDictionary(lang);
      const html = await container.renderToString(
        getAstroComponent(LEGAL_PAGE_PATHS.cookies[lang]),
      );

      expect(html).toContain(dict.legalPages.cookies.zeroCookiesBadge);
      expect(html).not.toContain(dict.legalPages.pendingNotice);
      expect(html).toContain(dict.legalPages.cookies.storageKeyLabel);
      expect(html).toContain(LANG_STORAGE_KEY);
      expect(html).toContain('localStorage');
      expect(html).toContain('22.2');
      expect(html).toContain('LSSI-CE');
      expect(html).toContain('AEPD');
    },
  );

  it.each(['es', 'ca'] as const)(
    'Accesibilidad (%s) declares WCAG 2.2 AA conformance target, concrete measures, and direct feedback channels',
    async (lang) => {
      process.env.SITE_URL = PROD_ENV.siteUrl;
      process.env.BASE_PATH = PROD_ENV.basePath;

      const container = await createContainer();
      const dict = getDictionary(lang);
      const html = await container.renderToString(
        getAstroComponent(LEGAL_PAGE_PATHS.accessibility[lang]),
      );

      expect(html).toContain(dict.legalPages.accessibility.conformanceBadge);
      expect(html).not.toContain(dict.legalPages.pendingNotice);
      expect(html).toContain('WCAG 2.2');
      expect(html).toContain('prefers-reduced-motion');
      expect(html).toContain('@axe-core/playwright');
      expect(html).toContain(`mailto:${SITE_CONFIG.contact.email}`);
      expect(html).toContain(buildTelHref());
      expect(html).toContain(SITE_CONFIG.contact.whatsappDisplay);
      expect(html).toContain(SITE_CONFIG.contact.hoursDisplay[lang]);
    },
  );
});
