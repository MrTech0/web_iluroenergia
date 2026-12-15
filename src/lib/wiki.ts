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

export interface WikiAlternateCollectionEntry {
  readonly data: {
    readonly lang: Locale;
    readonly translationKey: string;
    readonly slug: string;
  };
}

/**
 * Build a map keyed by `translationKey` containing canonical `{ es, ca }` paths without `basePath`
 * so `getAlternatePath()` and `BaseLayout` can switch directly to the translated article.
 */
export function buildWikiAlternatesMap(
  entries: readonly WikiAlternateCollectionEntry[],
): Record<string, Record<Locale, string>> {
  const byKey: Record<string, Partial<Record<Locale, string>>> = {};

  for (const entry of entries) {
    const key = entry.data.translationKey.trim();
    const bucket = (byKey[key] ??= {});
    bucket[entry.data.lang] = getWikiArticlePath(entry.data.lang, entry.data.slug, '/');
  }

  const alternates: Record<string, Record<Locale, string>> = {};
  for (const [key, pair] of Object.entries(byKey)) {
    alternates[key] = {
      es: pair.es ?? ROUTE_MAP.wiki.es,
      ca: pair.ca ?? ROUTE_MAP.wiki.ca,
    };
  }

  return alternates;
}

export type WikiCategory = 'facturas' | 'reactiva' | 'solar' | 'mercado';
export type WikiAudience = 'todos' | 'pymes' | 'particulares';

export interface WikiPreviewArticle {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly category: WikiCategory;
  readonly audience: WikiAudience;
  readonly readingTimeMinutes: number;
  readonly publishedAt: string;
  readonly updatedAt: string;
}

export interface WikiPreviewCollectionEntry {
  readonly data: WikiPreviewArticle & { readonly lang: Locale };
}

/**
 * Select the latest localized Wiki articles sorted by `updatedAt` desc, `publishedAt` desc, and `slug`.
 */
export function selectLatestWikiPreview(
  entries: readonly WikiPreviewCollectionEntry[],
  limit = 3,
): WikiPreviewArticle[] {
  return [...entries]
    .sort(
      (a, b) =>
        b.data.updatedAt.localeCompare(a.data.updatedAt) ||
        b.data.publishedAt.localeCompare(a.data.publishedAt) ||
        a.data.slug.localeCompare(b.data.slug),
    )
    .slice(0, limit)
    .map((entry) => ({
      slug: entry.data.slug,
      title: entry.data.title,
      description: entry.data.description,
      category: entry.data.category,
      audience: entry.data.audience,
      readingTimeMinutes: entry.data.readingTimeMinutes,
      publishedAt: entry.data.publishedAt,
      updatedAt: entry.data.updatedAt,
    }));
}
