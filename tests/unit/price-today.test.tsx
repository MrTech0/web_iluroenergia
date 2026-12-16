// @vitest-environment node
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { afterEach, describe, expect, it } from 'vitest';
import { getDictionary } from '../../src/i18n/locales';
import { isValidMwhPriceSnapshot, resolveDisplayedDayContext } from '../../src/lib/mwh-prices';
import { loadMwhPriceSnapshot } from '../../src/lib/mwh-store';
import { GET as getPreciosMwhJson } from '../../src/pages/datos/precios-mwh.json';

type AstroComponent = Parameters<AstroContainer['renderToString']>[0];

const pricePages = import.meta.glob<{ default: AstroComponent }>(
  ['../../src/pages/es/precio-hoy.astro', '../../src/pages/ca/preu-avui.astro'],
  { eager: true },
);

const EsPricesPage = pricePages['../../src/pages/es/precio-hoy.astro']!.default;
const CaPricesPage = pricePages['../../src/pages/ca/preu-avui.astro']!.default;

const ORIGINAL_SITE_URL = process.env.SITE_URL;
const ORIGINAL_BASE_PATH = process.env.BASE_PATH;

async function createContainer(): Promise<AstroContainer> {
  const renderers = await loadRenderers([getContainerRenderer()]);
  return AstroContainer.create({ renderers });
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

describe('MWh snapshot store and JSON endpoint', () => {
  it('loads valid verified seed/generated snapshot and serves valid JSON from /datos/precios-mwh.json', async () => {
    const snapshot = loadMwhPriceSnapshot();
    expect(isValidMwhPriceSnapshot(snapshot)).toBe(true);
    expect(snapshot.days.length).toBeGreaterThanOrEqual(7);
    expect(snapshot.sourceStatus.crossCheckedDates.length).toBeGreaterThan(0);

    const response = await getPreciosMwhJson({} as Parameters<typeof getPreciosMwhJson>[0]);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('application/json');
    const body = JSON.parse(await response.text()) as unknown;
    expect(isValidMwhPriceSnapshot(body)).toBe(true);
  });
});

describe('Precio Hoy / Preu Avui SSR pages', () => {
  it('renders /es/precio-hoy/ with single h1, OMIE/PVPC data, accessible SVG+table, Dataset JSON-LD, and official attributions', async () => {
    process.env.SITE_URL = 'https://www.iluroenergia.com';
    process.env.BASE_PATH = '/';

    const container = await createContainer();
    const dict = getDictionary('es');
    const snapshot = loadMwhPriceSnapshot();
    const context = resolveDisplayedDayContext(snapshot);
    const html = await container.renderToString(EsPricesPage);

    expect(html).toContain('<html lang="es">');
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(dict.priceTodayPage.title);
    expect(html).toContain('role="tablist"');
    expect(html).toContain(dict.priceTodayPage.marketTabs.omie.label);
    expect(html).toContain(dict.priceTodayPage.marketTabs.pvpc.label);
    expect(html).toContain('<svg');
    expect(html).toContain('<table');
    expect(html).toContain('Red Eléctrica de España');
    expect(html).toContain('OMIE');
    expect(html).toContain('"@type":"Dataset"');
    expect(html).toContain('https://www.iluroenergia.com/datos/precios-mwh.json');

    if (context.activeDay?.omie) {
      expect(html).toContain('00:00–01:00');
    }
  });

  it('renders /ca/preu-avui/ with staging BASE_PATH prefixes and Catalan copy', async () => {
    process.env.SITE_URL = 'https://org.github.io';
    process.env.BASE_PATH = '/web_iluroenergia/';

    const container = await createContainer();
    const dict = getDictionary('ca');
    const html = await container.renderToString(CaPricesPage);

    expect(html).toContain('<html lang="ca">');
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(dict.priceTodayPage.title);
    expect(html).toContain(dict.priceTodayPage.marketTabs.omie.label);
    expect(html).toContain('https://org.github.io/web_iluroenergia/datos/precios-mwh.json');
    expect(html).toContain('href="/web_iluroenergia/ca/preu-avui/" aria-current="page"');
  });
});
