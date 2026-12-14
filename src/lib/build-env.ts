export const PRODUCTION_SITE_URL = 'https://www.iluroenergia.com';
export const PRODUCTION_DOMAIN = 'www.iluroenergia.com';

export interface BuildEnv {
  siteUrl: string;
  basePath: string;
  isProductionDomain: boolean;
}

/**
 * Normalize a deployment base path so it always starts and ends with `/`.
 */
export function normalizeBasePath(raw?: string): string {
  const cleaned = (raw ?? '')
    .trim()
    .replace(/\/+/g, '/')
    .replace(/^\/+|\/+$/g, '');

  return cleaned.length > 0 ? `/${cleaned}/` : '/';
}

function normalizeSiteUrl(raw?: string): string {
  const trimmed = (raw ?? '').trim().replace(/\/+$/g, '');
  return trimmed.length > 0 ? trimmed : PRODUCTION_SITE_URL;
}

/**
 * Resolve Astro build target metadata and determine whether GitHub Pages `CNAME` should be emitted.
 */
export function resolveBuildEnv(
  env: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {},
): BuildEnv {
  const siteUrl = normalizeSiteUrl(env.SITE_URL);
  const basePath = normalizeBasePath(env.BASE_PATH);
  const isProductionDomain = siteUrl === PRODUCTION_SITE_URL && basePath === '/';

  return {
    siteUrl,
    basePath,
    isProductionDomain,
  };
}
