import {
  buildHreflangUrlsFromPaths,
  getAlternatePath,
  getHreflangUrls,
  getLocalizedPath,
  withBase,
  type HreflangUrls,
  type Locale,
  type PageKey,
} from '@/i18n/routes';
import type { BuildEnv } from '@/lib/build-env';

/**
 * Strip deployment `basePath` from an arbitrary application or route path so `withBase()`
 * never double-prefixes paths.
 */
export function stripBasePrefix(rawPath: string, basePath: string): string {
  const collapsed = rawPath.trim().replace(/\/+/g, '/');
  if (!collapsed || collapsed === '/') {
    return '/';
  }
  const withLeading = collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
  if (basePath !== '/') {
    const baseWithoutTrailing = basePath.slice(0, -1);
    if (withLeading === baseWithoutTrailing || withLeading === basePath) {
      return '/';
    }
    if (withLeading.startsWith(basePath)) {
      const rest = withLeading.slice(basePath.length);
      return rest.length > 0 ? `/${rest}` : '/';
    }
  }
  return withLeading;
}

/**
 * Normalize a route path (removing any redundant `basePath`) with leading and trailing slashes.
 */
export function normalizeRouteWithTrailingSlash(rawPath: string, basePath: string): string {
  const stripped = stripBasePrefix(rawPath, basePath);
  if (stripped === '/') {
    return '/';
  }
  return stripped.endsWith('/') ? stripped : `${stripped}/`;
}

/**
 * Normalize a canonical route path while preserving explicit file endpoints such as `/404.html`.
 */
export function normalizeCanonicalRoute(rawPath: string, basePath: string): string {
  const stripped = stripBasePrefix(rawPath, basePath);
  if (stripped === '/' || /\.(?:html|xml|txt|json)$/i.test(stripped)) {
    return stripped;
  }
  return stripped.endsWith('/') ? stripped : `${stripped}/`;
}

/**
 * Normalize an explicit bilingual alternate path pair so both `es` and `ca` routes carry trailing slashes.
 */
export function normalizeAlternatePaths(
  alternatePaths: { es: string; ca: string },
  basePath: string,
): { es: string; ca: string } {
  return {
    es: normalizeRouteWithTrailingSlash(alternatePaths.es, basePath),
    ca: normalizeRouteWithTrailingSlash(alternatePaths.ca, basePath),
  };
}

/**
 * Resolve the opposite-language URL for header switchers across static routes, Wiki pairs, and fallbacks.
 */
export function resolveAlternateHref(opts: {
  lang: Locale;
  pageKey?: PageKey;
  alternatePaths?: { es: string; ca: string };
  pathname: string;
  basePath: string;
  wikiAlternates?: Record<string, Record<Locale, string>>;
}): string {
  const alternateLang: Locale = opts.lang === 'es' ? 'ca' : 'es';
  if (opts.alternatePaths) {
    const normalized = normalizeAlternatePaths(opts.alternatePaths, opts.basePath);
    return withBase(normalized[alternateLang], opts.basePath);
  }
  if (opts.pageKey) {
    return getLocalizedPath(opts.pageKey, alternateLang, opts.basePath);
  }
  return getAlternatePath(opts.pathname, alternateLang, opts.basePath, opts.wikiAlternates);
}

/**
 * Compute canonical URL, optional `hreflang` URLs, favicon path, and robots directive for `<head>`.
 */
export function resolveHeadSeoMeta(opts: {
  env: BuildEnv;
  canonicalPath: string;
  pageKey?: PageKey;
  alternatePaths?: { es: string; ca: string };
  noindex?: boolean;
}): {
  canonicalUrl: string;
  hreflangUrls: HreflangUrls | undefined;
  robotsContent: 'index, follow' | 'noindex, nofollow';
  faviconHref: string;
} {
  const cleanSiteUrl = opts.env.siteUrl.trim().replace(/\/+$/g, '');
  const normalizedCanonical = normalizeCanonicalRoute(opts.canonicalPath, opts.env.basePath);
  const canonicalUrl = `${cleanSiteUrl}${withBase(normalizedCanonical, opts.env.basePath)}`;

  const hreflangUrls = opts.alternatePaths
    ? buildHreflangUrlsFromPaths(
        normalizeAlternatePaths(opts.alternatePaths, opts.env.basePath),
        cleanSiteUrl,
        opts.env.basePath,
      )
    : opts.pageKey
      ? getHreflangUrls(opts.pageKey, cleanSiteUrl, opts.env.basePath)
      : undefined;

  const shouldNoindex = !opts.env.isProductionDomain || Boolean(opts.noindex);

  return {
    canonicalUrl,
    hreflangUrls,
    robotsContent: shouldNoindex ? 'noindex, nofollow' : 'index, follow',
    faviconHref: withBase('/favicon.svg', opts.env.basePath),
  };
}

/**
 * Serialize a Schema.org JSON-LD payload safely for inline `<script type="application/ld+json">`.
 */
export function serializeJsonLd(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}
