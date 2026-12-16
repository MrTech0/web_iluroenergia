import { expect, test, type Page } from '@playwright/test';
import { SITE_CONFIG } from '../../src/config/site';
import { LANG_STORAGE_KEY } from '../../src/i18n/detect-language';
import { withBase } from '../../src/i18n/routes';
import { resolveBuildEnv } from '../../src/lib/build-env';
import { buildSitemapHreflangLookup } from '../../src/lib/sitemap';

const buildEnv = resolveBuildEnv();
const route = (path: string): string => withBase(path, buildEnv.basePath);

async function waitForIslandsHydrated(page: Page): Promise<void> {
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

test.describe('Bilingual routing, LanguageSwitcher, interactive islands, and technical endpoints', () => {
  test('Root / auto-detects ca-ES -> /ca/, es-ES -> /es/, and en-US fallback -> /es/', async ({
    browser,
  }) => {
    const cases: readonly { locale: string; expectedPath: string }[] = [
      { locale: 'ca-ES', expectedPath: route('/ca/') },
      { locale: 'es-ES', expectedPath: route('/es/') },
      { locale: 'en-US', expectedPath: route('/es/') },
    ];

    for (const item of cases) {
      const context = await browser.newContext({ locale: item.locale });
      const page = await context.newPage();
      await page.goto(route('/'));
      await page.waitForURL((url) => url.pathname === item.expectedPath);
      expect(new URL(page.url()).pathname).toBe(item.expectedPath);
      await context.close();
    }
  });

  test('LanguageSwitcher navigates between translated routes and persists iluro_lang across / revisits', async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: 'ca-ES' });
    const page = await context.newPage();

    await page.goto(route('/ca/serveis/bateries-condensadors/'));
    await waitForIslandsHydrated(page);
    const switchToEs = page.locator('header nav a[lang="es"]').first();
    await expect(switchToEs).toBeVisible();
    await switchToEs.click();

    const expectedEsPath = route('/es/servicios/baterias-condensadores/');
    await page.waitForURL((url) => url.pathname === expectedEsPath);
    expect(new URL(page.url()).pathname).toBe(expectedEsPath);
    const storedLang = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      LANG_STORAGE_KEY,
    );
    expect(storedLang).toBe('es');

    // Revisiting root / even with ca-ES browser locale honors localStorage override -> /es/
    await page.goto(route('/'));
    const expectedEsHomePath = route('/es/');
    await page.waitForURL((url) => url.pathname === expectedEsHomePath);
    expect(new URL(page.url()).pathname).toBe(expectedEsHomePath);

    await context.close();
  });

  test('LanguageSwitcher on Wiki guide /es/wiki/entender-factura-luz/ navigates directly to /ca/wiki/entendre-factura-llum/', async ({
    page,
  }) => {
    await page.goto(route('/es/wiki/entender-factura-luz/'));
    const switchToCa = page.locator('header nav a[lang="ca"]').first();
    await expect(switchToCa).toBeVisible();
    await switchToCa.click();

    const expectedCaWikiPath = route('/ca/wiki/entendre-factura-llum/');
    await page.waitForURL((url) => url.pathname === expectedCaWikiPath);
    expect(new URL(page.url()).pathname).toBe(expectedCaWikiPath);
    await expect(page.locator('h1')).toContainText(/factura de la llum/i);
  });

  test('ContactRouter dynamically updates wa.me / mailto hrefs and updates [aria-live="polite"] on copy email', async ({
    context,
    page,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(route('/es/contacto/'));
    await waitForIslandsHydrated(page);

    const whatsappLink = page.getByRole('link', { name: /Abrir WhatsApp con mensaje listo/i });
    const mailtoLink = page.getByRole('link', { name: /Abrir correo electrónico/i });

    const initialWa = await whatsappLink.getAttribute('href');
    const initialMail = await mailtoLink.getAttribute('href');
    expect(initialWa).toContain(`https://wa.me/${SITE_CONFIG.contact.whatsappDigits}?text=`);
    expect(initialMail).toContain(`mailto:${SITE_CONFIG.contact.email}?subject=`);
    expect(decodeURIComponent(initialWa ?? '')).toContain('pyme');
    expect(decodeURIComponent(initialMail ?? '')).toContain('análisis de factura');

    await page.getByRole('button', { name: 'Colaborador (autónomo)' }).click();
    await page.getByRole('button', { name: 'Estudio fotovoltaico' }).click();

    const updatedWa = await whatsappLink.getAttribute('href');
    const updatedMail = await mailtoLink.getAttribute('href');
    expect(updatedWa).not.toBe(initialWa);
    expect(updatedMail).not.toBe(initialMail);
    expect(decodeURIComponent(updatedWa ?? '')).toContain('comercial autónomo');
    expect(decodeURIComponent(updatedWa ?? '')).toContain('fotovoltaica');
    expect(decodeURIComponent(updatedMail ?? '')).toContain('estudio de fotovoltaica');
    expect(updatedMail).not.toContain('+');

    const copyBtn = page.getByRole('button', { name: 'Copiar dirección de correo' });
    await copyBtn.click();

    const liveOutput = page.locator('output[aria-live="polite"]');
    await expect(liveOutput).toContainText(SITE_CONFIG.contact.email);
  });

  test('WikiFilter filters articles by audience/category and resets cleanly', async ({ page }) => {
    await page.goto(route('/es/wiki/'));
    await waitForIslandsHydrated(page);

    const articleListItems = page.locator('main ul li article');
    await expect(articleListItems).toHaveCount(6);
    const liveStatus = page.locator('main output[aria-live="polite"]').first();
    await expect(liveStatus).toContainText('6 guías encontradas');

    await page.getByRole('button', { name: 'PYMES', exact: true }).click();
    await page.getByRole('button', { name: 'Reactiva', exact: true }).click();
    await expect(articleListItems).toHaveCount(1);
    await expect(liveStatus).toContainText('1 guía encontrada');

    // Combination with 0 matches shows empty state and reset button
    await page.getByRole('button', { name: 'Particulares', exact: true }).click();
    await expect(articleListItems).toHaveCount(0);
    await expect(liveStatus).toContainText('0 guías encontradas');

    const resetButton = page.getByRole('button', { name: 'Ver todas las guías' });
    await expect(resetButton).toBeVisible();
    await resetButton.click();

    await expect(articleListItems).toHaveCount(6);
    await expect(liveStatus).toContainText('6 guías encontradas');
  });

  test('Technical endpoints (/llms.txt, /llms-full.txt, /robots.txt, /sitemap-index.xml, /sitemap-0.xml, /404.html) return 200 with expected content', async ({
    request,
  }) => {
    const llmsRes = await request.get(route('/llms.txt'));
    expect(llmsRes.status()).toBe(200);
    const llmsBody = await llmsRes.text();
    expect(llmsBody).toContain(`# ${SITE_CONFIG.brandName}`);
    expect(llmsBody).toContain('## Servicios');
    expect(llmsBody).toContain('## Precio del MWh hoy (España)');
    expect(llmsBody).toContain('/es/precio-hoy/');
    expect(llmsBody).toContain('/datos/precios-mwh.json');
    expect(llmsBody).toContain('Mataró');
    expect(llmsBody).toContain(SITE_CONFIG.contact.email);

    const pricesJsonRes = await request.get(route('/datos/precios-mwh.json'));
    expect(pricesJsonRes.status()).toBe(200);
    const pricesJson = (await pricesJsonRes.json()) as {
      version: number;
      timezone: string;
      days: unknown[];
    };
    expect(pricesJson.version).toBe(1);
    expect(pricesJson.timezone).toBe('Europe/Madrid');
    expect(pricesJson.days.length).toBeGreaterThanOrEqual(7);

    const llmsFullRes = await request.get(route('/llms-full.txt'));
    expect(llmsFullRes.status()).toBe(200);
    const llmsFullBody = await llmsFullRes.text();
    expect(llmsFullBody).toContain(`# ${SITE_CONFIG.brandName}`);
    expect(llmsFullBody).toContain('Puntos clave:');
    expect(llmsFullBody).toContain('/es/wiki/entender-factura-luz/');

    const robotsRes = await request.get(route('/robots.txt'));
    expect(robotsRes.status()).toBe(200);
    const robotsBody = await robotsRes.text();
    expect(robotsBody).toContain('User-agent: *');
    if (buildEnv.isProductionDomain) {
      expect(robotsBody).toContain('Allow: /');
      expect(robotsBody).toContain('Sitemap:');
    } else {
      expect(robotsBody).toContain('Disallow: /');
    }

    const sitemapIndexRes = await request.get(route('/sitemap-index.xml'));
    expect(sitemapIndexRes.status()).toBe(200);
    const sitemapIndexXml = await sitemapIndexRes.text();
    expect(sitemapIndexXml).toContain('sitemap-0.xml');

    const sitemap0Res = await request.get(route('/sitemap-0.xml'));
    expect(sitemap0Res.status()).toBe(200);
    const sitemap0Xml = await sitemap0Res.text();
    const urlBlocks = sitemap0Xml.match(/<url>[\s\S]*?<\/url>/g) ?? [];
    expect(urlBlocks).toHaveLength(38);
    expect(sitemap0Xml).not.toContain('404.html');

    const lookup = buildSitemapHreflangLookup(buildEnv);
    for (const block of urlBlocks) {
      const locMatch = /<loc>([^<]+)<\/loc>/.exec(block);
      expect(locMatch?.[1]).toBeTruthy();
      const loc = locMatch![1]!;
      const expected = lookup.get(loc);
      expect(expected, `Missing sitemap hreflang mapping for ${loc}`).toBeDefined();
      expect(block).toContain(
        `<xhtml:link rel="alternate" hreflang="es-ES" href="${expected!.es}"/>`,
      );
      expect(block).toContain(`<xhtml:link rel="alternate" hreflang="ca" href="${expected!.ca}"/>`);
      expect(block).toContain(
        `<xhtml:link rel="alternate" hreflang="x-default" href="${expected!.xDefault}"/>`,
      );
    }

    const notFoundRes = await request.get(route('/404.html'));
    expect(notFoundRes.status()).toBe(200);
    const notFoundHtml = await notFoundRes.text();
    expect(notFoundHtml).toContain('Página no encontrada');
    expect(notFoundHtml).toContain('Pàgina no trobada');
    expect(notFoundHtml).toContain(`href="${route('/es/')}"`);
    expect(notFoundHtml).toContain(`href="${route('/ca/')}"`);
  });

  test('Precio Hoy / Preu Avui switches OMIE/PVPC tabs, expands 96 quarter-hours, and translates routes', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(route('/es/precio-hoy/'));
    await waitForIslandsHydrated(page);

    const headerOverflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(headerOverflow.scrollWidth).toBeLessThanOrEqual(headerOverflow.clientWidth);

    await expect(page.locator('h1')).toContainText(/Precio del MWh hoy en España/i);
    await expect(page.locator('main [role="tabpanel"]:not([hidden]) table tbody tr')).toHaveCount(
      24,
    );

    const quarterToggle = page.locator('main button[aria-expanded]').first();
    await expect(quarterToggle).toHaveAttribute('aria-expanded', 'false');
    await quarterToggle.click();
    await expect(quarterToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('main [role="tabpanel"]:not([hidden]) table tbody tr')).toHaveCount(
      96,
    );

    await page.getByRole('tab', { name: /Tarifa regulada/i }).click();
    await expect(page.locator('main [role="tabpanel"]:not([hidden]) table tbody tr')).toHaveCount(
      24,
    );

    const switchToCa = page.locator('header nav a[lang="ca"]').first();
    await switchToCa.click();
    const expectedCaPath = route('/ca/preu-avui/');
    await page.waitForURL((url) => url.pathname === expectedCaPath);
    await expect(page.locator('h1')).toContainText(/Preu del MWh avui a Espanya/i);
  });
});
