import { normalizeBasePath } from '../lib/build-env';

export type Locale = 'es' | 'ca';

export const SUPPORTED_LOCALES: readonly Locale[] = ['es', 'ca'] as const;

/**
 * Type guard verifying whether an arbitrary value is a supported site locale.
 */
export function isLocale(value: unknown): value is Locale {
  return value === 'es' || value === 'ca';
}

export type PageKey =
  | 'home'
  | 'analysis'
  | 'capacitors'
  | 'solar'
  | 'prices'
  | 'about'
  | 'partners'
  | 'wiki'
  | 'contact'
  | 'legal'
  | 'privacy'
  | 'cookies'
  | 'accessibility';

/**
 * Canonical bilingual path pairs without `basePath`, always leading and trailing `/`.
 */
export const ROUTE_MAP: Record<PageKey, Record<Locale, string>> = {
  home: {
    es: '/es/',
    ca: '/ca/',
  },
  analysis: {
    es: '/es/servicios/analisis-facturas/',
    ca: '/ca/serveis/analisi-factures/',
  },
  capacitors: {
    es: '/es/servicios/baterias-condensadores/',
    ca: '/ca/serveis/bateries-condensadors/',
  },
  solar: {
    es: '/es/servicios/fotovoltaica/',
    ca: '/ca/serveis/fotovoltaica/',
  },
  prices: {
    es: '/es/precio-hoy/',
    ca: '/ca/preu-avui/',
  },
  about: {
    es: '/es/nosotros/',
    ca: '/ca/nosaltres/',
  },
  partners: {
    es: '/es/colaboradores/',
    ca: '/ca/col-laboradors/',
  },
  wiki: {
    es: '/es/wiki/',
    ca: '/ca/wiki/',
  },
  contact: {
    es: '/es/contacto/',
    ca: '/ca/contacte/',
  },
  legal: {
    es: '/es/aviso-legal/',
    ca: '/ca/avis-legal/',
  },
  privacy: {
    es: '/es/privacidad/',
    ca: '/ca/privacitat/',
  },
  cookies: {
    es: '/es/cookies/',
    ca: '/ca/galetes/',
  },
  accessibility: {
    es: '/es/accesibilidad/',
    ca: '/ca/accessibilitat/',
  },
};

export interface HreflangUrls {
  es: string;
  ca: string;
  xDefault: string;
}

/**
 * Prefix an application-relative path with the normalized deployment `basePath`.
 */
export function withBase(path: string, basePath = '/'): string {
  const normalizedBase = normalizeBasePath(basePath);
  const cleanPath = path.trim().replace(/\/+/g, '/').replace(/^\/+/, '');
  return cleanPath.length > 0 ? `${normalizedBase}${cleanPath}` : normalizedBase;
}

/**
 * Resolve a known `PageKey` into a `basePath`-prefixed path for the given locale.
 */
export function getLocalizedPath(key: PageKey, lang: Locale, basePath = '/'): string {
  return withBase(ROUTE_MAP[key][lang], basePath);
}

function stripBasePath(pathname: string, basePath = '/'): string {
  const rawPath = pathname.split(/[?#]/, 1)[0] ?? '/';
  const collapsed = rawPath.trim().replace(/\/+/g, '/');
  const normalizedPath = collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
  const normalizedBase = normalizeBasePath(basePath);

  if (normalizedBase === '/') {
    return normalizedPath;
  }

  const baseWithoutTrailing = normalizedBase.slice(0, -1);
  if (normalizedPath === baseWithoutTrailing || normalizedPath === normalizedBase) {
    return '/';
  }

  if (normalizedPath.startsWith(normalizedBase)) {
    return `/${normalizedPath.slice(normalizedBase.length)}`;
  }

  return normalizedPath;
}

function normalizeRoutePath(pathname: string): string {
  const trimmed = pathname.trim().replace(/\/+/g, '/');
  if (trimmed === '' || trimmed === '/') {
    return '/';
  }
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Resolve the equivalent path in `targetLang` for static routes, dynamic Wiki pairs, or fallback home.
 */
export function getAlternatePath(
  pathname: string,
  targetLang: Locale,
  basePath = '/',
  wikiAlternates?: Record<string, Record<Locale, string>>,
): string {
  const stripped = normalizeRoutePath(stripBasePath(pathname, basePath));

  for (const pair of Object.values(ROUTE_MAP)) {
    if (pair.es === stripped || pair.ca === stripped) {
      return withBase(pair[targetLang], basePath);
    }
  }

  if (wikiAlternates) {
    for (const pair of Object.values(wikiAlternates)) {
      const esPath = normalizeRoutePath(pair.es);
      const caPath = normalizeRoutePath(pair.ca);
      if (esPath === stripped || caPath === stripped) {
        return withBase(normalizeRoutePath(pair[targetLang]), basePath);
      }
    }
  }

  return getLocalizedPath('home', targetLang, basePath);
}

/**
 * Build full canonical `hreflang` URLs (`es`, `ca`, and `xDefault` pointing to `es`) from localized paths.
 */
export function buildHreflangUrlsFromPaths(
  paths: { es: string; ca: string },
  siteUrl: string,
  basePath = '/',
): HreflangUrls {
  const cleanSiteUrl = siteUrl.trim().replace(/\/+$/g, '');
  const es = `${cleanSiteUrl}${withBase(paths.es, basePath)}`;
  const ca = `${cleanSiteUrl}${withBase(paths.ca, basePath)}`;

  return {
    es,
    ca,
    xDefault: es,
  };
}

/**
 * Build full canonical `hreflang` URLs (`es`, `ca`, `xDefault`) for a `PageKey`.
 */
export function getHreflangUrls(key: PageKey, siteUrl: string, basePath = '/'): HreflangUrls {
  return buildHreflangUrlsFromPaths(ROUTE_MAP[key], siteUrl, basePath);
}
