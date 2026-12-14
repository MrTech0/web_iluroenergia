import { ROUTE_MAP, withBase, type Locale } from '@/i18n/routes';

export interface WikiParityReport {
  missingInCa: string[];
  missingInEs: string[];
  duplicateSlugs: string[];
}

export interface WikiParityEntry {
  lang: 'es' | 'ca';
  translationKey: string;
  slug: string;
}

/**
 * Validate bilingual (`es`/`ca`) Wiki parity and detect duplicate slugs within a language.
 */
export function checkWikiParity(entries: readonly WikiParityEntry[]): WikiParityReport {
  const esKeys = new Set<string>();
  const caKeys = new Set<string>();
  const seenSlugs = new Set<string>();
  const duplicateSlugs = new Set<string>();

  for (const entry of entries) {
    const key = entry.translationKey.trim();
    const slug = entry.slug.trim().replace(/^\/+|\/+$/g, '');

    if (entry.lang === 'es') {
      esKeys.add(key);
    } else {
      caKeys.add(key);
    }

    const scopedSlug = `${entry.lang}:${slug}`;
    if (seenSlugs.has(scopedSlug)) {
      duplicateSlugs.add(scopedSlug);
    } else {
      seenSlugs.add(scopedSlug);
    }
  }

  const missingInCa = [...esKeys].filter((key) => !caKeys.has(key)).sort();
  const missingInEs = [...caKeys].filter((key) => !esKeys.has(key)).sort();

  return {
    missingInCa,
    missingInEs,
    duplicateSlugs: [...duplicateSlugs].sort(),
  };
}

/**
 * Build a `basePath`-prefixed canonical Wiki article path with a trailing slash.
 */
export function getWikiArticlePath(lang: Locale, slug: string, basePath = '/'): string {
  const cleanSlug = slug.trim().replace(/^\/+|\/+$/g, '');
  const articlePath =
    cleanSlug.length > 0 ? `${ROUTE_MAP.wiki[lang]}${cleanSlug}/` : ROUTE_MAP.wiki[lang];
  return withBase(articlePath, basePath);
}
