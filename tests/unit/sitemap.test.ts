// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ROUTE_MAP } from '../../src/i18n/routes';
import {
  buildSitemapHreflangLookup,
  createSitemapSerializer,
  loadWikiAlternatePathPairs,
} from '../../src/lib/sitemap';

describe('src/lib/sitemap.ts (@astrojs/sitemap serialize parity)', () => {
  it('loads all 6 bilingual Wiki article path pairs from src/content/wiki', () => {
    const pairs = loadWikiAlternatePathPairs();
    expect(pairs).toHaveLength(6);
    expect(pairs).toContainEqual({
      es: '/es/wiki/entender-factura-luz/',
      ca: '/ca/wiki/entendre-factura-llum/',
    });
    expect(pairs).toContainEqual({
      es: '/es/wiki/mercado-libre-vs-pvpc/',
      ca: '/ca/wiki/mercat-lliure-vs-pvpc/',
    });
  });

  it('attaches symmetric es-ES, ca, and x-default links for all 38 localized URLs in production', () => {
    const siteUrl = 'https://www.iluroenergia.com';
    const basePath = '/';
    const lookup = buildSitemapHreflangLookup({ siteUrl, basePath });
    const serialize = createSitemapSerializer({ siteUrl, basePath });

    expect(lookup.size).toBe(38);

    for (const [url, expected] of lookup.entries()) {
      const serialized = serialize({ url });
      expect(serialized.links).toEqual([
        { lang: 'es-ES', url: expected.es },
        { lang: 'ca', url: expected.ca },
        { lang: 'x-default', url: expected.xDefault },
      ]);
      expect(expected.xDefault).toBe(expected.es);
    }

    expect(serialize({ url: `${siteUrl}${ROUTE_MAP.capacitors.ca}` }).links).toEqual([
      { lang: 'es-ES', url: 'https://www.iluroenergia.com/es/servicios/baterias-condensadores/' },
      { lang: 'ca', url: 'https://www.iluroenergia.com/ca/serveis/bateries-condensadors/' },
      {
        lang: 'x-default',
        url: 'https://www.iluroenergia.com/es/servicios/baterias-condensadores/',
      },
    ]);
  });

  it('applies staging BASE_PATH cleanly to all 38 localized sitemap entries and leaves unknown URLs untouched', () => {
    const siteUrl = 'https://org.github.io';
    const basePath = '/web_iluroenergia/';
    const lookup = buildSitemapHreflangLookup({ siteUrl, basePath });
    const serialize = createSitemapSerializer({ siteUrl, basePath });

    expect(lookup.size).toBe(38);

    const wikiItem = serialize({
      url: 'https://org.github.io/web_iluroenergia/ca/wiki/mercat-lliure-vs-pvpc/',
    });
    expect(wikiItem.links).toEqual([
      {
        lang: 'es-ES',
        url: 'https://org.github.io/web_iluroenergia/es/wiki/mercado-libre-vs-pvpc/',
      },
      {
        lang: 'ca',
        url: 'https://org.github.io/web_iluroenergia/ca/wiki/mercat-lliure-vs-pvpc/',
      },
      {
        lang: 'x-default',
        url: 'https://org.github.io/web_iluroenergia/es/wiki/mercado-libre-vs-pvpc/',
      },
    ]);

    const unknownItem = { url: 'https://org.github.io/web_iluroenergia/unknown/' };
    expect(serialize(unknownItem)).toEqual(unknownItem);
  });
});
