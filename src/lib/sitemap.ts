import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SitemapItem } from '@astrojs/sitemap';
import {
  buildHreflangUrlsFromPaths,
  isLocale,
  ROUTE_MAP,
  type HreflangUrls,
  type Locale,
} from '../i18n/routes';

const DEFAULT_WIKI_DIR = fileURLToPath(new URL('../content/wiki', import.meta.url));

export interface SitemapPathPair {
  es: string;
  ca: string;
}

export interface SitemapSerializerOptions {
  siteUrl: string;
  basePath: string;
  wikiDir?: string;
}

function collectMarkdownFiles(dirPath: string): string[] {
  const entries = readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(fullPath);
    }
  }

  return files.sort();
}

function parseScalarField(frontmatter: string, fieldName: string): string | undefined {
  const match = new RegExp(`^${fieldName}:\\s*(.+)$`, 'm').exec(frontmatter);
  if (!match?.[1]) {
    return undefined;
  }
  return match[1]
    .trim()
    .replace(/\s+#.*$/, '')
    .replace(/^['"]|['"]$/g, '')
    .trim();
}

/**
 * Load `{ es, ca }` Wiki article path pairs (without `basePath`) from Markdown frontmatter.
 */
export function loadWikiAlternatePathPairs(wikiDir = DEFAULT_WIKI_DIR): SitemapPathPair[] {
  const byTranslationKey = new Map<string, Partial<Record<Locale, string>>>();

  for (const filePath of collectMarkdownFiles(wikiDir)) {
    const content = readFileSync(filePath, 'utf8');
    const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content);
    if (!fmMatch?.[1]) {
      continue;
    }

    const frontmatter = fmMatch[1];
    const translationKey = parseScalarField(frontmatter, 'translationKey');
    const lang = parseScalarField(frontmatter, 'lang');
    const slug = parseScalarField(frontmatter, 'slug');

    if (!translationKey || !isLocale(lang) || !slug) {
      continue;
    }

    const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
    const bucket = byTranslationKey.get(translationKey) ?? {};
    bucket[lang] = `${ROUTE_MAP.wiki[lang]}${cleanSlug}/`;
    byTranslationKey.set(translationKey, bucket);
  }

  const pairs: SitemapPathPair[] = [];
  for (const bucket of byTranslationKey.values()) {
    if (bucket.es && bucket.ca) {
      pairs.push({ es: bucket.es, ca: bucket.ca });
    }
  }

  return pairs;
}

/**
 * Build a lookup map from every localized URL (`es` and `ca`) to its symmetric `hreflang` URLs.
 */
export function buildSitemapHreflangLookup(
  options: SitemapSerializerOptions,
): Map<string, HreflangUrls> {
  const lookup = new Map<string, HreflangUrls>();
  const allPairs: SitemapPathPair[] = [
    ...Object.values(ROUTE_MAP),
    ...loadWikiAlternatePathPairs(options.wikiDir),
  ];

  for (const pair of allPairs) {
    const urls = buildHreflangUrlsFromPaths(pair, options.siteUrl, options.basePath);
    lookup.set(urls.es, urls);
    lookup.set(urls.ca, urls);
  }

  return lookup;
}

/**
 * Create an `@astrojs/sitemap` `serialize(item)` hook attaching `es-ES`, `ca`, and `x-default`
 * `<xhtml:link>` alternates to all 36 static and Wiki localized URLs (including translated slugs).
 */
export function createSitemapSerializer(
  options: SitemapSerializerOptions,
): (item: SitemapItem) => SitemapItem {
  const lookup = buildSitemapHreflangLookup(options);

  return (item: SitemapItem): SitemapItem => {
    const urls = lookup.get(item.url);
    if (!urls) {
      return item;
    }

    return {
      ...item,
      links: [
        { lang: 'es-ES', url: urls.es },
        { lang: 'ca', url: urls.ca },
        { lang: 'x-default', url: urls.xDefault },
      ],
    };
  };
}
