import { describe, expect, it, vi } from 'vitest';
import {
  LANG_STORAGE_KEY,
  buildInlineRedirectScript,
  detectDeviceLocale,
  resolvePreferredLocale,
} from '../../src/i18n/detect-language';
import { getDictionary } from '../../src/i18n/locales';
import { ca } from '../../src/i18n/locales/ca';
import { es } from '../../src/i18n/locales/es';
import {
  ROUTE_MAP,
  buildHreflangUrlsFromPaths,
  getAlternatePath,
  getHreflangUrls,
  getLocalizedPath,
  withBase,
  type Locale,
  type PageKey,
} from '../../src/i18n/routes';

const EXPECTED_PAGE_KEYS: readonly PageKey[] = [
  'home',
  'analysis',
  'capacitors',
  'solar',
  'prices',
  'about',
  'partners',
  'wiki',
  'contact',
  'legal',
  'privacy',
  'cookies',
  'accessibility',
];

function assertDeepStructureAndNonEmptyStrings(
  esNode: unknown,
  caNode: unknown,
  path = 'root',
): void {
  expect(typeof esNode, `Type mismatch at ${path}`).toBe(typeof caNode);

  if (typeof esNode === 'string' && typeof caNode === 'string') {
    expect(esNode.trim().length, `Empty es string at ${path}`).toBeGreaterThan(0);
    expect(caNode.trim().length, `Empty ca string at ${path}`).toBeGreaterThan(0);
    expect(esNode, `Placeholder token in es at ${path}`).not.toMatch(/\b(?:TODO|TBD|FIXME)\b/);
    expect(caNode, `Placeholder token in ca at ${path}`).not.toMatch(/\b(?:TODO|TBD|FIXME)\b/);
    return;
  }

  if (Array.isArray(esNode) || Array.isArray(caNode)) {
    expect(Array.isArray(esNode) && Array.isArray(caNode), `Array mismatch at ${path}`).toBe(true);
    const esArr = esNode as unknown[];
    const caArr = caNode as unknown[];
    expect(esArr.length, `Array length mismatch at ${path}`).toBe(caArr.length);
    for (let i = 0; i < esArr.length; i += 1) {
      assertDeepStructureAndNonEmptyStrings(esArr[i], caArr[i], `${path}[${i}]`);
    }
    return;
  }

  if (
    esNode !== null &&
    caNode !== null &&
    typeof esNode === 'object' &&
    typeof caNode === 'object'
  ) {
    const esObj = esNode as Record<string, unknown>;
    const caObj = caNode as Record<string, unknown>;
    const esKeys = Object.keys(esObj).sort();
    const caKeys = Object.keys(caObj).sort();

    expect(esKeys, `Object key parity mismatch at ${path}`).toEqual(caKeys);

    for (const key of esKeys) {
      assertDeepStructureAndNonEmptyStrings(esObj[key], caObj[key], `${path}.${key}`);
    }
    return;
  }

  expect(esNode, `Unexpected value mismatch at ${path}`).toEqual(caNode);
}

function runInlineScript(opts: {
  basePath: string;
  storedLang?: string | null;
  storageThrows?: boolean;
  navigatorLanguages?: readonly string[];
  navigatorLanguage?: string;
}): string | undefined {
  const script = buildInlineRedirectScript(opts.basePath);
  const replaceMock = vi.fn<(url: string) => void>();

  const mockWindow = {
    location: {
      replace: replaceMock,
    },
    localStorage: {
      getItem: (key: string) => {
        if (opts.storageThrows) {
          throw new DOMException('Blocked in private mode', 'SecurityError');
        }
        return key === LANG_STORAGE_KEY ? (opts.storedLang ?? null) : null;
      },
    },
  };

  const mockNavigator = {
    languages: opts.navigatorLanguages,
    language: opts.navigatorLanguage,
  };

  const runner = new Function('window', 'navigator', script);
  runner(mockWindow, mockNavigator);

  expect(replaceMock).toHaveBeenCalledTimes(1);
  return replaceMock.mock.calls[0]?.[0];
}

describe('bilingual routes and base path helpers (src/i18n/routes.ts)', () => {
  it('prefixes paths cleanly with withBase across staging and production base paths', () => {
    expect(withBase('/es/contacto/', '/web_iluroenergia/')).toBe('/web_iluroenergia/es/contacto/');
    expect(withBase('/es/contacto/', '/')).toBe('/es/contacto/');
    expect(withBase('/', '/web_iluroenergia/')).toBe('/web_iluroenergia/');
    expect(withBase('/', '/')).toBe('/');
    expect(withBase('/es/contacto/', 'web_iluroenergia')).toBe('/web_iluroenergia/es/contacto/');
    expect(withBase('/favicon.svg', '/web_iluroenergia/')).toBe('/web_iluroenergia/favicon.svg');
  });

  it('defines distinct es and ca canonical paths with leading and trailing slashes for every PageKey', () => {
    expect(Object.keys(ROUTE_MAP).sort()).toEqual([...EXPECTED_PAGE_KEYS].sort());

    for (const key of EXPECTED_PAGE_KEYS) {
      const pair = ROUTE_MAP[key];
      expect(pair.es.startsWith('/es/'), `${key}.es must start with /es/`).toBe(true);
      expect(pair.ca.startsWith('/ca/'), `${key}.ca must start with /ca/`).toBe(true);
      expect(pair.es.endsWith('/'), `${key}.es must end with /`).toBe(true);
      expect(pair.ca.endsWith('/'), `${key}.ca must end with /`).toBe(true);
      expect(pair.es, `${key} es/ca must be distinct`).not.toBe(pair.ca);
    }

    expect(getLocalizedPath('capacitors', 'ca', '/web_iluroenergia/')).toBe(
      '/web_iluroenergia/ca/serveis/bateries-condensadors/',
    );
    expect(getLocalizedPath('partners', 'ca')).toBe('/ca/col-laboradors/');
  });

  it('resolves exact alternate routes in ROUTE_MAP, wikiAlternates, and safe home fallback', () => {
    expect(
      getAlternatePath(
        '/web_iluroenergia/es/servicios/baterias-condensadores/',
        'ca',
        '/web_iluroenergia/',
      ),
    ).toBe('/web_iluroenergia/ca/serveis/bateries-condensadors/');

    expect(getAlternatePath('/ca/col-laboradors/', 'es', '/')).toBe('/es/colaboradores/');
    expect(getAlternatePath('/es/precio-hoy/', 'ca', '/')).toBe('/ca/preu-avui/');
    expect(getAlternatePath('/ca/preu-avui/', 'es', '/')).toBe('/es/precio-hoy/');

    // Tolerates missing trailing slash on input pathname
    expect(getAlternatePath('/es/analisis-facturas', 'ca', '/')).toBe('/ca/');
    expect(getAlternatePath('/es/servicios/analisis-facturas', 'ca', '/')).toBe(
      '/ca/serveis/analisi-factures/',
    );

    const wikiAlternates: Record<string, Record<Locale, string>> = {
      'entender-factura-luz': {
        es: '/es/wiki/entender-factura-luz/',
        ca: '/ca/wiki/entendre-factura-llum/',
      },
    };

    expect(
      getAlternatePath(
        '/web_iluroenergia/es/wiki/entender-factura-luz/',
        'ca',
        '/web_iluroenergia/',
        wikiAlternates,
      ),
    ).toBe('/web_iluroenergia/ca/wiki/entendre-factura-llum/');

    expect(getAlternatePath('/ca/wiki/entendre-factura-llum/', 'es', '/', wikiAlternates)).toBe(
      '/es/wiki/entender-factura-luz/',
    );

    // Unknown route falls back to target locale home
    expect(
      getAlternatePath('/web_iluroenergia/es/ruta-inexistente/', 'ca', '/web_iluroenergia/'),
    ).toBe('/web_iluroenergia/ca/');
    expect(getAlternatePath('/', 'ca', '/')).toBe('/ca/');
  });

  it('builds symmetric hreflang URLs where xDefault points to the Spanish route', () => {
    expect(getHreflangUrls('home', 'https://www.iluroenergia.com', '/')).toEqual({
      es: 'https://www.iluroenergia.com/es/',
      ca: 'https://www.iluroenergia.com/ca/',
      xDefault: 'https://www.iluroenergia.com/es/',
    });

    expect(getHreflangUrls('capacitors', 'https://org.github.io/', '/web_iluroenergia/')).toEqual({
      es: 'https://org.github.io/web_iluroenergia/es/servicios/baterias-condensadores/',
      ca: 'https://org.github.io/web_iluroenergia/ca/serveis/bateries-condensadors/',
      xDefault: 'https://org.github.io/web_iluroenergia/es/servicios/baterias-condensadores/',
    });

    expect(
      buildHreflangUrlsFromPaths(
        {
          es: '/es/wiki/entender-factura-luz/',
          ca: '/ca/wiki/entendre-factura-llum/',
        },
        'https://www.iluroenergia.com',
        '/',
      ),
    ).toEqual({
      es: 'https://www.iluroenergia.com/es/wiki/entender-factura-luz/',
      ca: 'https://www.iluroenergia.com/ca/wiki/entendre-factura-llum/',
      xDefault: 'https://www.iluroenergia.com/es/wiki/entender-factura-luz/',
    });
  });
});

describe('device language detection and inline redirect generator (src/i18n/detect-language.ts)', () => {
  it('detects Catalan and Spanish device locales with safe Spanish fallback', () => {
    expect(LANG_STORAGE_KEY).toBe('iluro_lang');
    expect(detectDeviceLocale(['ca-ES', 'es-ES'])).toBe('ca');
    expect(detectDeviceLocale(['ca-AD'])).toBe('ca');
    expect(detectDeviceLocale(['ca'])).toBe('ca');
    expect(detectDeviceLocale(['es-ES'])).toBe('es');
    expect(detectDeviceLocale(['es-ES', 'ca-ES'])).toBe('es');
    expect(detectDeviceLocale(['en-US'])).toBe('es');
    expect(detectDeviceLocale(['en-US', 'ca-ES'])).toBe('ca');
    expect(detectDeviceLocale([])).toBe('es');
    expect(detectDeviceLocale(undefined)).toBe('es');
    expect(detectDeviceLocale(['en-US'], 'ca')).toBe('ca');
  });

  it('respects valid storedLang overrides and falls back to device detection on invalid values', () => {
    expect(resolvePreferredLocale({ navigatorLanguages: ['ca-ES', 'es-ES'] })).toBe('ca');
    expect(resolvePreferredLocale({ navigatorLanguages: ['ca-AD'] })).toBe('ca');
    expect(resolvePreferredLocale({ navigatorLanguages: ['es-ES'] })).toBe('es');
    expect(resolvePreferredLocale({ navigatorLanguages: ['en-US'] })).toBe('es');
    expect(resolvePreferredLocale({ navigatorLanguages: [] })).toBe('es');
    expect(resolvePreferredLocale({ storedLang: 'es', navigatorLanguages: ['ca-ES'] })).toBe('es');
    expect(resolvePreferredLocale({ storedLang: 'ca', navigatorLanguages: ['es-ES'] })).toBe('ca');
    expect(resolvePreferredLocale({ storedLang: 'fr', navigatorLanguages: ['ca-ES'] })).toBe('ca');
    expect(resolvePreferredLocale({ storedLang: 'fr', navigatorLanguages: ['en-US'] })).toBe('es');
  });

  it('builds a resilient <head> redirect script using try/catch and normalized basePath', () => {
    const script = buildInlineRedirectScript('/web_iluroenergia/');
    expect(script).toContain('try');
    expect(script).toContain('catch');
    expect(script).toContain('localStorage');
    expect(script).toContain(LANG_STORAGE_KEY);
    expect(script).toContain('/web_iluroenergia/ca/');
    expect(script).toContain('/web_iluroenergia/es/');

    expect(
      runInlineScript({
        basePath: '/web_iluroenergia/',
        navigatorLanguages: ['ca-ES', 'es-ES'],
      }),
    ).toBe('/web_iluroenergia/ca/');

    expect(
      runInlineScript({
        basePath: '/web_iluroenergia/',
        storedLang: 'es',
        navigatorLanguages: ['ca-ES'],
      }),
    ).toBe('/web_iluroenergia/es/');

    expect(
      runInlineScript({
        basePath: '/',
        storageThrows: true,
        navigatorLanguages: ['ca-AD'],
      }),
    ).toBe('/ca/');

    expect(
      runInlineScript({
        basePath: '/',
        storageThrows: true,
        navigatorLanguages: [],
        navigatorLanguage: 'en-US',
      }),
    ).toBe('/es/');
  });
});

describe('strictly typed bilingual dictionaries (src/i18n/locales/)', () => {
  it('enforces exact recursive key parity and non-empty strings across es and ca', () => {
    assertDeepStructureAndNonEmptyStrings(es, ca);
    expect(getDictionary('es')).toBe(es);
    expect(getDictionary('ca')).toBe(ca);
  });

  it('enforces honest simulation labels, delivery model accuracy, and authentic es/ca terminology', () => {
    expect(es.common.simulationBadge).toBe('Ejemplo orientativo / Simulación tipo');
    expect(ca.common.simulationBadge).toBe('Exemple orientatiu / Simulació tipus');

    // Catalan orthography & business accuracy checks
    const caSerialized = JSON.stringify(ca);
    expect(caSerialized).toContain('col·laboradors');
    expect(caSerialized).toContain('instal·lació');
    expect(caSerialized).toContain('autònom');
    expect(caSerialized).toContain('rendib');
    expect(caSerialized).toContain('gratuït');
    expect(caSerialized).toContain('sense compromís');

    // Spanish business accuracy checks
    const esSerialized = JSON.stringify(es);
    expect(esSerialized).toContain('multicomercializadora');
    expect(esSerialized).toContain('autónomo');
    expect(esSerialized).toContain('sin compromiso');
    expect(esSerialized).toContain('baterías de condensadores');
    expect(esSerialized).toContain('fotovoltaica');
    expect(esSerialized).toContain('PYMES');
    expect(esSerialized).toContain('particulares');
  });
});
