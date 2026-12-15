// @vitest-environment node
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SITE_CONFIG } from '../../src/config/site';
import { getDictionary } from '../../src/i18n/locales';
import { ROUTE_MAP, type Locale } from '../../src/i18n/routes';
import {
  rehypeWrapTables,
  type HastElementNode,
  type HastNode,
} from '../../src/lib/rehype-wrap-tables';
import { buildWikiAlternatesMap, checkWikiParity } from '../../src/lib/wiki';

type AstroComponent = Parameters<AstroContainer['renderToString']>[0];

interface ParsedWikiFrontmatter {
  translationKey: string;
  lang: Locale;
  slug: string;
  title: string;
  description: string;
  category: 'facturas' | 'reactiva' | 'solar' | 'mercado';
  audience: 'todos' | 'pymes' | 'particulares';
  readingTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
  keyTakeaways: string[];
  faqs: { question: string; answer: string }[];
}

interface MarkdownGlobModule {
  default: AstroComponent;
  frontmatter?: ParsedWikiFrontmatter;
  getHeadings?: () => { depth: number; slug: string; text: string }[];
  rawContent?: () => string;
}

vi.mock('astro:content', () => {
  const modules = import.meta.glob<MarkdownGlobModule>('../../src/content/wiki/**/*.md', {
    eager: true,
  });

  const entries = Object.entries(modules).map(([, mod]) => {
    const fm = mod.frontmatter!;
    return {
      id: `${fm.lang}/${fm.slug}`,
      collection: 'wiki' as const,
      data: fm,
      moduleRef: mod,
    };
  });

  return {
    getCollection: async (
      _collection: string,
      filter?: (entry: (typeof entries)[number]) => boolean,
    ) => (filter ? entries.filter(filter) : entries),
    render: async (entry: (typeof entries)[number]) => ({
      Content: entry.moduleRef.default,
      headings: entry.moduleRef.getHeadings ? entry.moduleRef.getHeadings() : [],
    }),
  };
});

const EXPECTED_PAIRS: readonly {
  translationKey: string;
  esSlug: string;
  caSlug: string;
  category: ParsedWikiFrontmatter['category'];
  audience: ParsedWikiFrontmatter['audience'];
}[] = [
  {
    translationKey: 'understand-electricity-bill',
    esSlug: 'entender-factura-luz',
    caSlug: 'entendre-factura-llum',
    category: 'facturas',
    audience: 'todos',
  },
  {
    translationKey: 'reactive-energy-capacitors',
    esSlug: 'energia-reactiva-baterias-condensadores',
    caSlug: 'energia-reactiva-bateries-condensadors',
    category: 'reactiva',
    audience: 'pymes',
  },
  {
    translationKey: 'free-vs-regulated-market',
    esSlug: 'mercado-libre-vs-pvpc',
    caSlug: 'mercat-lliure-vs-pvpc',
    category: 'mercado',
    audience: 'todos',
  },
  {
    translationKey: 'cups-and-study-data',
    esSlug: 'codigo-cups-datos-estudio',
    caSlug: 'codi-cups-dades-estudi',
    category: 'facturas',
    audience: 'todos',
  },
  {
    translationKey: 'solar-profitability',
    esSlug: 'rentabilidad-placas-solares',
    caSlug: 'rendibilitat-plaques-solars',
    category: 'solar',
    audience: 'todos',
  },
  {
    translationKey: 'understand-gas-bill',
    esSlug: 'entender-factura-gas',
    caSlug: 'entendre-factura-gas',
    category: 'facturas',
    audience: 'todos',
  },
];

interface WikiAstroModule {
  default: AstroComponent;
  getStaticPaths?: () => Promise<{ params: { slug: string } }[]>;
}

const astroModules = import.meta.glob<WikiAstroModule>(
  [
    '../../src/pages/es/wiki/index.astro',
    '../../src/pages/ca/wiki/index.astro',
    '../../src/pages/es/wiki/[slug].astro',
    '../../src/pages/ca/wiki/[slug].astro',
  ],
  { eager: true },
);

const wikiMarkdownModules = import.meta.glob<MarkdownGlobModule>(
  ['../../src/content/wiki/**/*.md'],
  { eager: true },
);

function getAstroModule(relativePath: string): WikiAstroModule {
  const mod = astroModules[relativePath];
  if (!mod) {
    throw new Error(`Missing Astro module in import.meta.glob: ${relativePath}`);
  }
  return mod;
}

function getAstroComponent(relativePath: string): AstroComponent {
  return getAstroModule(relativePath).default;
}

const WIKI_DIR = path.resolve(process.cwd(), 'src/content/wiki');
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

function expectUniqueLabeledAsides(html: string): void {
  const asideTags = Array.from(html.matchAll(/<aside\b([^>]*)>/g), (match) => match[1] ?? '');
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

function extractMarkdownBody(rawFileContent: string): string {
  const match = /^---\r?\n[\s\S]*?\r?\n---\r?\n([\s\S]*)$/.exec(rawFileContent);
  return match?.[1] ?? rawFileContent;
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

describe('Energy Wiki markdown guides (6 es + 6 ca)', () => {
  it('has exactly 6 ES and 6 CA Markdown files without leftover .gitkeep placeholders', async () => {
    const esFiles = (await readdir(path.join(WIKI_DIR, 'es'))).sort();
    const caFiles = (await readdir(path.join(WIKI_DIR, 'ca'))).sort();

    expect(existsSync(path.join(WIKI_DIR, 'es', '.gitkeep'))).toBe(false);
    expect(existsSync(path.join(WIKI_DIR, 'ca', '.gitkeep'))).toBe(false);
    expect(esFiles).toEqual(EXPECTED_PAIRS.map((pair) => `${pair.esSlug}.md`).sort());
    expect(caFiles).toEqual(EXPECTED_PAIRS.map((pair) => `${pair.caSlug}.md`).sort());
  });

  it('passes checkWikiParity, schema metadata rules, editorial honesty checks, and link validation', async () => {
    const entries = Object.entries(wikiMarkdownModules).map(([modulePath, mod]) => {
      const fm = mod.frontmatter;
      expect(fm, `Missing frontmatter in ${modulePath}`).toBeDefined();
      return { modulePath, fm: fm! };
    });

    expect(entries).toHaveLength(12);

    const parityReport = checkWikiParity(
      entries.map(({ fm }) => ({
        lang: fm.lang,
        translationKey: fm.translationKey,
        slug: fm.slug,
      })),
    );
    expect(parityReport).toEqual({
      missingInCa: [],
      missingInEs: [],
      duplicateSlugs: [],
    });

    const esKeys = entries.filter(({ fm }) => fm.lang === 'es').map(({ fm }) => fm.translationKey);
    const caKeys = entries.filter(({ fm }) => fm.lang === 'ca').map(({ fm }) => fm.translationKey);
    expect(new Set(esKeys).size).toBe(6);
    expect(new Set(caKeys).size).toBe(6);

    for (const pair of EXPECTED_PAIRS) {
      const esEntry = entries.find(
        ({ fm }) => fm.lang === 'es' && fm.translationKey === pair.translationKey,
      );
      const caEntry = entries.find(
        ({ fm }) => fm.lang === 'ca' && fm.translationKey === pair.translationKey,
      );
      expect(esEntry?.fm.slug).toBe(pair.esSlug);
      expect(caEntry?.fm.slug).toBe(pair.caSlug);
      expect(esEntry?.fm.category).toBe(pair.category);
      expect(caEntry?.fm.category).toBe(pair.category);
      expect(esEntry?.fm.audience).toBe(pair.audience);
      expect(caEntry?.fm.audience).toBe(pair.audience);
    }

    const validInternalRoutes = new Set<string>([
      ...Object.values(ROUTE_MAP).flatMap((pair) => [pair.es, pair.ca]),
      ...entries.map(({ fm }) => `/es/wiki/${fm.slug}/`.replace(/^\/es\//, `/${fm.lang}/`)),
    ]);

    for (const { modulePath, fm } of entries) {
      expect(fm.title.trim().length).toBeGreaterThan(0);
      expect(fm.description.trim().length).toBeGreaterThan(0);
      expect(fm.readingTimeMinutes).toBeGreaterThan(0);
      expect(Number.isInteger(fm.readingTimeMinutes)).toBe(true);
      expect(fm.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(fm.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(fm.keyTakeaways.length).toBeGreaterThanOrEqual(2);
      for (const item of fm.keyTakeaways) {
        expect(item.trim().length).toBeGreaterThan(0);
      }
      expect(fm.faqs.length).toBeGreaterThanOrEqual(1);
      for (const faq of fm.faqs) {
        expect(faq.question.trim().length).toBeGreaterThan(0);
        expect(faq.answer.trim().length).toBeGreaterThan(0);
      }

      const filePath = path.resolve(process.cwd(), modulePath.replace('../../', ''));
      const rawFile = await readFile(filePath, 'utf8');
      const body = extractMarkdownBody(rawFile);

      // No H1 inside Markdown bodies (WikiArticleLayout renders the sole page <h1>).
      expect(body).not.toMatch(/^#\s+/m);
      // Must include at least two H2 sections for a real TOC.
      expect((body.match(/^##\s+/gm) ?? []).length).toBeGreaterThanOrEqual(2);
      // No raw HTML blocks that would pollute llms-full.txt.
      expect(body).not.toMatch(/<\/?(?:div|span|section|script|iframe|blockquote)\b/i);
      // No fake testimonials.
      expect(body).not.toMatch(/\btestimonio/i);

      // Validate all internal Markdown links resolve cleanly from the article's URL and respect BASE_PATH.
      const articleBaseUrl = `https://www.iluroenergia.com/${fm.lang}/wiki/${fm.slug}/`;
      for (const match of body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
        const href = match[1]?.trim() ?? '';
        if (
          href.startsWith('https://') ||
          href.startsWith('http://') ||
          href.startsWith('mailto:') ||
          href.startsWith('tel:') ||
          href.startsWith('#')
        ) {
          continue;
        }
        expect(
          href.startsWith('/'),
          `Use relative links instead of root-absolute "${href}" in ${modulePath}`,
        ).toBe(false);
        const resolved = new URL(href, articleBaseUrl);
        expect(
          validInternalRoutes.has(resolved.pathname),
          `Broken internal link "${href}" -> "${resolved.pathname}" in ${modulePath}`,
        ).toBe(true);
      }
    }
  });
});

describe('Energy Wiki pages (/es/wiki/, /ca/wiki/, and [slug])', () => {
  it('renders /es/wiki/ and /ca/wiki/ with all 6 localized guides, filter controls, monotonic headings, and BASE_PATH support', async () => {
    const EsWikiIndex = getAstroComponent('../../src/pages/es/wiki/index.astro');
    const CaWikiIndex = getAstroComponent('../../src/pages/ca/wiki/index.astro');
    const container = await createContainer();

    process.env.SITE_URL = PROD_ENV.siteUrl;
    process.env.BASE_PATH = PROD_ENV.basePath;
    const esHtml = await container.renderToString(EsWikiIndex);
    const esDict = getDictionary('es');

    expect(esHtml).toContain('<html lang="es">');
    expectSingleH1AndMonotonicHeadings(esHtml);
    expectUniqueLabeledAsides(esHtml);
    expect(esHtml).toContain(esDict.wikiPage.title);
    expect(esHtml).toContain(esDict.wikiPage.filter.audienceLabel);
    expect(esHtml).toContain(esDict.wikiPage.filter.categoryLabel);
    expect(esHtml).toContain(`6 ${esDict.wikiPage.filter.resultsCountPlural}`);
    for (const pair of EXPECTED_PAIRS) {
      expect(esHtml).toContain(`href="/es/wiki/${pair.esSlug}/"`);
    }

    const esSchemas = extractJsonLdPayloads(esHtml);
    expect(
      esSchemas.find(
        (item) => Array.isArray(item['@type']) && item['@type'].includes('Organization'),
      ),
    ).toBeDefined();
    expect(esSchemas.find((item) => item['@type'] === 'BreadcrumbList')).toBeDefined();

    process.env.SITE_URL = STAGING_ENV.siteUrl;
    process.env.BASE_PATH = STAGING_ENV.basePath;
    const caHtml = await container.renderToString(CaWikiIndex);
    const caDict = getDictionary('ca');

    expect(caHtml).toContain('<html lang="ca">');
    expectSingleH1AndMonotonicHeadings(caHtml);
    expectUniqueLabeledAsides(caHtml);
    expect(caHtml).toContain(caDict.wikiPage.title);
    expect(caHtml).toContain(`6 ${caDict.wikiPage.filter.resultsCountPlural}`);
    for (const pair of EXPECTED_PAIRS) {
      expect(caHtml).toContain(`href="/web_iluroenergia/ca/wiki/${pair.caSlug}/"`);
    }
    for (const href of extractInternalLinks(caHtml)) {
      expect(href.startsWith('/web_iluroenergia/')).toBe(true);
    }
  });

  it('renders ALL 12 ES and CA article pages with valid getStaticPaths, En resumen/En resum box, TOC anchors, FaqAccordion, DirectContactBanner, exact hreflang alternates, and Article+FAQ+Breadcrumb JSON-LD', async () => {
    const { getCollection } = await import('astro:content');
    const esSlugMod = getAstroModule('../../src/pages/es/wiki/[slug].astro');
    const caSlugMod = getAstroModule('../../src/pages/ca/wiki/[slug].astro');
    const EsWikiArticlePage = esSlugMod.default;
    const CaWikiArticlePage = caSlugMod.default;

    expect(esSlugMod.getStaticPaths).toBeDefined();
    expect(caSlugMod.getStaticPaths).toBeDefined();
    const esPaths = await esSlugMod.getStaticPaths!();
    const caPaths = await caSlugMod.getStaticPaths!();
    expect(esPaths.map((item) => item.params.slug).sort()).toEqual(
      EXPECTED_PAIRS.map((pair) => pair.esSlug).sort(),
    );
    expect(caPaths.map((item) => item.params.slug).sort()).toEqual(
      EXPECTED_PAIRS.map((pair) => pair.caSlug).sort(),
    );

    const allEntries = await getCollection('wiki');
    const wikiAlternates = buildWikiAlternatesMap(allEntries);
    const container = await createContainer();

    for (const pair of EXPECTED_PAIRS) {
      const esEntry = allEntries.find(
        (entry) => entry.data.lang === 'es' && entry.data.translationKey === pair.translationKey,
      );
      const caEntry = allEntries.find(
        (entry) => entry.data.lang === 'ca' && entry.data.translationKey === pair.translationKey,
      );
      expect(esEntry).toBeDefined();
      expect(caEntry).toBeDefined();

      process.env.SITE_URL = PROD_ENV.siteUrl;
      process.env.BASE_PATH = PROD_ENV.basePath;
      const esHtml = await container.renderToString(EsWikiArticlePage, {
        props: { entry: esEntry, wikiAlternates },
        request: new Request(`https://www.iluroenergia.com/es/wiki/${pair.esSlug}/`),
      });
      const esDict = getDictionary('es');

      expect(esHtml).toContain('<html lang="es">');
      const esTitleMatch = /<title>([\s\S]*?)<\/title>/.exec(esHtml);
      expect(esTitleMatch?.[1]).toBe(`${esEntry!.data.title} | ${SITE_CONFIG.brandName}`);
      expect(esTitleMatch?.[1]).not.toContain(esDict.brandTagline);
      expectSingleH1AndMonotonicHeadings(esHtml);
      expectUniqueLabeledAsides(esHtml);
      expect(esHtml).toContain(esEntry!.data.title);
      expect(esHtml).toContain(esDict.wikiPage.article.summaryHeading);
      expect(esHtml).toContain(esEntry!.data.keyTakeaways[0]!);
      expect(esHtml).toContain(esDict.wikiPage.article.faqHeading);
      expect(esHtml).toContain(esEntry!.data.faqs[0]!.question);
      expect(esHtml).toContain(esDict.wikiPage.article.ctaHeading);
      expect(esHtml).toContain(
        `<link rel="canonical" href="https://www.iluroenergia.com/es/wiki/${pair.esSlug}/">`,
      );
      expect(esHtml).toContain(
        `<link rel="alternate" hreflang="es-ES" href="https://www.iluroenergia.com/es/wiki/${pair.esSlug}/">`,
      );
      expect(esHtml).toContain(
        `<link rel="alternate" hreflang="ca" href="https://www.iluroenergia.com/ca/wiki/${pair.caSlug}/">`,
      );
      expect(esHtml).toContain(`href="/ca/wiki/${pair.caSlug}/"`);

      // Verify every TOC link matches an actual rendered heading ID.
      const renderedHeadingIds = new Set(
        Array.from(esHtml.matchAll(/<h[2-3]\b[^>]*\bid="([^"]+)"/g), (match) => match[1]!),
      );
      const tocLinks = Array.from(
        esHtml.matchAll(/<aside\b[\s\S]*?<\/aside>/g),
        (aside) => aside[0],
      ).flatMap((asideHtml) =>
        Array.from(asideHtml.matchAll(/href="#([^"]+)"/g), (match) => match[1]!).filter(
          (id) => id !== 'contacto-directo',
        ),
      );
      expect(tocLinks.length).toBeGreaterThanOrEqual(2);
      for (const id of tocLinks) {
        expect(renderedHeadingIds.has(id)).toBe(true);
      }

      const esSchemas = extractJsonLdPayloads(esHtml);
      const articleSchema = esSchemas.find((item) => item['@type'] === 'Article');
      const faqSchema = esSchemas.find((item) => item['@type'] === 'FAQPage');
      const breadcrumbSchema = esSchemas.find((item) => item['@type'] === 'BreadcrumbList');
      expect(articleSchema).toBeDefined();
      expect(articleSchema?.headline).toBe(esEntry!.data.title);
      expect(faqSchema).toBeDefined();
      expect(breadcrumbSchema).toBeDefined();

      process.env.SITE_URL = STAGING_ENV.siteUrl;
      process.env.BASE_PATH = STAGING_ENV.basePath;
      const caHtml = await container.renderToString(CaWikiArticlePage, {
        props: { entry: caEntry, wikiAlternates },
        request: new Request(`https://org.github.io/web_iluroenergia/ca/wiki/${pair.caSlug}/`),
      });
      const caDict = getDictionary('ca');

      expect(caHtml).toContain('<html lang="ca">');
      const caTitleMatch = /<title>([\s\S]*?)<\/title>/.exec(caHtml);
      expect(caTitleMatch?.[1]).toBe(`${caEntry!.data.title} | ${SITE_CONFIG.brandName}`);
      expect(caTitleMatch?.[1]).not.toContain(caDict.brandTagline);
      expectSingleH1AndMonotonicHeadings(caHtml);
      expectUniqueLabeledAsides(caHtml);
      expect(caHtml).toContain(caDict.wikiPage.article.summaryHeading);
      expect(caHtml).toContain(caDict.wikiPage.article.ctaHeading);
      expect(caHtml).toContain(
        `<link rel="alternate" hreflang="es-ES" href="https://org.github.io/web_iluroenergia/es/wiki/${pair.esSlug}/">`,
      );
      expect(caHtml).toContain(
        `<link rel="alternate" hreflang="ca" href="https://org.github.io/web_iluroenergia/ca/wiki/${pair.caSlug}/">`,
      );
      expect(caHtml).toContain(`href="/web_iluroenergia/es/wiki/${pair.esSlug}/"`);
      for (const href of extractInternalLinks(caHtml)) {
        expect(href.startsWith('/web_iluroenergia/')).toBe(true);
      }

      if (pair.esSlug === 'mercado-libre-vs-pvpc') {
        expect(esHtml).toContain(
          '<div class="iluro-table-wrap" tabindex="0" role="region" aria-label="Tabla comparativa 1"><table>',
        );
        expect(caHtml).toContain(
          '<div class="iluro-table-wrap" tabindex="0" role="region" aria-label="Taula comparativa 1"><table>',
        );
      }
    }
  });
});

describe('rehypeWrapTables plugin', () => {
  function makeTableNode(): HastElementNode {
    return {
      type: 'element',
      tagName: 'table',
      properties: {},
      children: [],
    };
  }

  it('wraps multiple tables with unique localized aria-labels, role="region", and tabindex="0"', () => {
    const transform = rehypeWrapTables();
    const esTree: HastNode = {
      type: 'root',
      children: [makeTableNode(), { type: 'text', value: '\n' }, makeTableNode()],
    };
    transform(esTree, { history: ['src/content/wiki/es/mercado-libre-vs-pvpc.md'] });

    const esFirst = esTree.children?.[0] as HastElementNode;
    const esSecond = esTree.children?.[2] as HastElementNode;
    expect(esFirst.tagName).toBe('div');
    expect(esFirst.properties).toEqual({
      className: ['iluro-table-wrap'],
      tabIndex: 0,
      role: 'region',
      'aria-label': 'Tabla comparativa 1',
    });
    expect((esFirst.children[0] as HastElementNode).tagName).toBe('table');
    expect(esSecond.properties?.['aria-label']).toBe('Tabla comparativa 2');

    const caTree: HastNode = {
      type: 'root',
      children: [makeTableNode(), makeTableNode()],
    };
    transform(caTree, { history: ['src\\content\\wiki\\ca\\mercat-lliure-vs-pvpc.md'] });

    const caFirst = caTree.children?.[0] as HastElementNode;
    const caSecond = caTree.children?.[1] as HastElementNode;
    expect(caFirst.properties?.['aria-label']).toBe('Taula comparativa 1');
    expect(caSecond.properties?.['aria-label']).toBe('Taula comparativa 2');

    // Idempotent if executed again on an already wrapped tree.
    transform(caTree, { history: ['src/content/wiki/ca/mercat-lliure-vs-pvpc.md'] });
    const caWrapped = caTree.children?.[0] as HastElementNode | undefined;
    expect(caWrapped?.properties?.className).toEqual(['iluro-table-wrap']);
    expect((caWrapped?.children[0] as HastElementNode | undefined)?.tagName).toBe('table');
  });
});
