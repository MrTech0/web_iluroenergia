import { describe, expect, it } from 'vitest';
import { normalizeBasePath, resolveBuildEnv } from '../../src/lib/build-env';

describe('normalizeBasePath', () => {
  it('returns root slash for undefined, empty, whitespace, or slash-only inputs', () => {
    expect(normalizeBasePath(undefined)).toBe('/');
    expect(normalizeBasePath('')).toBe('/');
    expect(normalizeBasePath('   ')).toBe('/');
    expect(normalizeBasePath('/')).toBe('/');
    expect(normalizeBasePath('///')).toBe('/');
  });

  it('normalizes leading and trailing slashes around path segments', () => {
    expect(normalizeBasePath('/foo')).toBe('/foo/');
    expect(normalizeBasePath('foo')).toBe('/foo/');
    expect(normalizeBasePath('foo/')).toBe('/foo/');
    expect(normalizeBasePath('/web_iluroenergia/')).toBe('/web_iluroenergia/');
    expect(normalizeBasePath('//nested/path//')).toBe('/nested/path/');
  });
});

describe('resolveBuildEnv', () => {
  it('defaults to production iluroenergia.com domain at root with CNAME enabled', () => {
    expect(resolveBuildEnv({})).toEqual({
      siteUrl: 'https://www.iluroenergia.com',
      basePath: '/',
      isProductionDomain: true,
    });
  });

  it('treats empty string environment variables as defaults', () => {
    expect(resolveBuildEnv({ SITE_URL: '', BASE_PATH: '' })).toEqual({
      siteUrl: 'https://www.iluroenergia.com',
      basePath: '/',
      isProductionDomain: true,
    });
  });

  it('strips trailing slashes from SITE_URL while preserving production CNAME eligibility at root', () => {
    expect(resolveBuildEnv({ SITE_URL: 'https://www.iluroenergia.com/', BASE_PATH: '/' })).toEqual({
      siteUrl: 'https://www.iluroenergia.com',
      basePath: '/',
      isProductionDomain: true,
    });
  });

  it('normalizes uppercase scheme/host in SITE_URL before comparing against PRODUCTION_SITE_URL', () => {
    expect(resolveBuildEnv({ SITE_URL: 'HTTPS://WWW.ILUROENERGIA.COM/', BASE_PATH: '/' })).toEqual({
      siteUrl: 'https://www.iluroenergia.com',
      basePath: '/',
      isProductionDomain: true,
    });

    expect(
      resolveBuildEnv({ SITE_URL: 'HTTPS://Org.GitHub.IO/', BASE_PATH: '/web_iluroenergia/' }),
    ).toEqual({
      siteUrl: 'https://org.github.io',
      basePath: '/web_iluroenergia/',
      isProductionDomain: false,
    });
  });

  it('resolves staging subpath and disables production CNAME gating', () => {
    expect(
      resolveBuildEnv({
        SITE_URL: 'https://org.github.io',
        BASE_PATH: 'web_iluroenergia',
      }),
    ).toEqual({
      siteUrl: 'https://org.github.io',
      basePath: '/web_iluroenergia/',
      isProductionDomain: false,
    });
  });

  it('disables production CNAME gating when basePath is not root even on production siteUrl', () => {
    expect(
      resolveBuildEnv({
        SITE_URL: 'https://www.iluroenergia.com',
        BASE_PATH: '/web_iluroenergia/',
      }),
    ).toEqual({
      siteUrl: 'https://www.iluroenergia.com',
      basePath: '/web_iluroenergia/',
      isProductionDomain: false,
    });
  });

  it('disables production CNAME gating when siteUrl is not www.iluroenergia.com even at root', () => {
    expect(
      resolveBuildEnv({
        SITE_URL: 'https://example.github.io',
        BASE_PATH: '/',
      }),
    ).toEqual({
      siteUrl: 'https://example.github.io',
      basePath: '/',
      isProductionDomain: false,
    });
  });
});
