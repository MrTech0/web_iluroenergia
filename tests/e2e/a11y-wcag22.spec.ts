import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { withBase } from '../../src/i18n/routes';
import { resolveBuildEnv } from '../../src/lib/build-env';

const { basePath } = resolveBuildEnv();
const route = (path: string): string => withBase(path, basePath);

const WCAG22_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const AXE_ROUTES: readonly { name: string; path: string }[] = [
  { name: 'Home ES', path: '/es/' },
  { name: 'Home CA', path: '/ca/' },
  { name: 'Precio Hoy ES', path: '/es/precio-hoy/' },
  { name: 'Preu Avui CA', path: '/ca/preu-avui/' },
  { name: 'Análisis de facturas ES', path: '/es/servicios/analisis-facturas/' },
  { name: 'Bateries de condensadors CA', path: '/ca/serveis/bateries-condensadors/' },
  { name: 'Fotovoltaica ES', path: '/es/servicios/fotovoltaica/' },
  { name: 'Nosotros ES', path: '/es/nosotros/' },
  { name: 'Colaboradores ES', path: '/es/colaboradores/' },
  { name: 'Wiki index ES', path: '/es/wiki/' },
  { name: 'Wiki index CA', path: '/ca/wiki/' },
  { name: 'Wiki 4-col table ES (Mercado libre vs PVPC)', path: '/es/wiki/mercado-libre-vs-pvpc/' },
  { name: 'Wiki 4-col table CA (Mercat lliure vs PVPC)', path: '/ca/wiki/mercat-lliure-vs-pvpc/' },
  { name: 'Wiki article ES (Entender factura luz)', path: '/es/wiki/entender-factura-luz/' },
  { name: 'Contacto ES', path: '/es/contacto/' },
  { name: 'Aviso legal ES', path: '/es/aviso-legal/' },
  { name: 'Privacidad ES', path: '/es/privacidad/' },
  { name: 'Cookies ES', path: '/es/cookies/' },
  { name: 'Accesibilidad ES', path: '/es/accesibilidad/' },
  { name: 'Bilingual 404', path: '/404.html' },
];

const REFLOW_ROUTES: readonly { name: string; path: string }[] = [
  { name: 'Home ES', path: '/es/' },
  { name: 'Home CA', path: '/ca/' },
  { name: 'Precio Hoy ES', path: '/es/precio-hoy/' },
  { name: 'Preu Avui CA', path: '/ca/preu-avui/' },
  { name: 'Análisis de facturas ES (SimulationCard)', path: '/es/servicios/analisis-facturas/' },
  {
    name: 'Bateries de condensadors CA (SimulationCard)',
    path: '/ca/serveis/bateries-condensadors/',
  },
  { name: 'Wiki 4-col table ES', path: '/es/wiki/mercado-libre-vs-pvpc/' },
  { name: 'Wiki 4-col table CA', path: '/ca/wiki/mercat-lliure-vs-pvpc/' },
  { name: 'Contacto ES', path: '/es/contacto/' },
  { name: 'Aviso legal ES', path: '/es/aviso-legal/' },
];

async function runAxeScan(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(WCAG22_AA_TAGS).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

async function waitForIslandsHydrated(page: Page): Promise<void> {
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

async function assertFocusedElementNotObscuredByHeader(page: Page): Promise<{
  tag: string;
  outsideHeader: boolean;
}> {
  const info = await page.evaluate(() => {
    const active = document.activeElement;
    if (!(active instanceof HTMLElement)) {
      return { tag: 'none', outsideHeader: false, obscured: false, details: 'no activeElement' };
    }
    const header = document.querySelector('header');
    const outsideHeader = header ? !header.contains(active) : true;
    const isSkipLink = active.hasAttribute('data-skip-link');
    if (!header || !outsideHeader || isSkipLink) {
      return { tag: active.tagName, outsideHeader, obscured: false, details: 'skip/header' };
    }

    const headerRect = header.getBoundingClientRect();
    const elRect = active.getBoundingClientRect();
    const headerVisibleAtTop =
      headerRect.height > 0 && headerRect.bottom > 0 && headerRect.top <= 1;
    const overlapsHorizontally = elRect.left < headerRect.right && elRect.right > headerRect.left;
    const completelyUnderHeader =
      headerVisibleAtTop &&
      overlapsHorizontally &&
      elRect.top >= headerRect.top - 1 &&
      elRect.bottom <= headerRect.bottom + 1;

    return {
      tag: active.tagName,
      outsideHeader,
      obscured: completelyUnderHeader,
      details: `${active.tagName} "${(active.textContent ?? '').trim().slice(0, 40)}" el=[${Math.round(elRect.top)},${Math.round(elRect.bottom)}] header=[${Math.round(headerRect.top)},${Math.round(headerRect.bottom)}]`,
    };
  });

  expect(info.obscured, `Focused element obscured by sticky header: ${info.details}`).toBe(false);
  return { tag: info.tag, outsideHeader: info.outsideHeader };
}

test.describe('WCAG 2.2 AA accessibility, reflow, keyboard, and motion compliance', () => {
  for (const target of AXE_ROUTES) {
    test(`Axe WCAG 2.2 AA passes with 0 violations on ${target.name} (${target.path})`, async ({
      page,
    }) => {
      await page.goto(route(target.path));
      await expect(page.locator('main')).toBeVisible();
      await runAxeScan(page);
    });
  }

  for (const target of REFLOW_ROUTES) {
    test(`320x568 mobile reflow has zero horizontal page overflow on ${target.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await page.goto(route(target.path));
      await expect(page.locator('main')).toBeVisible();

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(320);
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    });
  }

  test('Wiki 4-column Markdown tables scroll locally inside .iluro-table-wrap at 320x568 without document overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });

    for (const path of ['/es/wiki/mercado-libre-vs-pvpc/', '/ca/wiki/mercat-lliure-vs-pvpc/']) {
      await page.goto(route(path));
      const wrap = page.locator('.iluro-table-wrap').first();
      await expect(wrap).toBeVisible();
      await expect(wrap).toHaveAttribute('tabindex', '0');
      await expect(wrap).toHaveAttribute('role', 'region');
      await expect(wrap).toHaveAttribute('aria-label', /.+/);

      const metrics = await page.evaluate(() => {
        const container = document.querySelector('.iluro-table-wrap');
        if (!(container instanceof HTMLElement)) {
          return null;
        }
        container.scrollLeft = 40;
        return {
          docScrollWidth: document.documentElement.scrollWidth,
          wrapClientWidth: container.clientWidth,
          wrapScrollWidth: container.scrollWidth,
          scrolledLeft: container.scrollLeft,
        };
      });

      expect(metrics).not.toBeNull();
      expect(metrics!.docScrollWidth).toBeLessThanOrEqual(320);
      expect(metrics!.wrapScrollWidth).toBeGreaterThanOrEqual(metrics!.wrapClientWidth);
      if (metrics!.wrapScrollWidth > metrics!.wrapClientWidth) {
        expect(metrics!.scrolledLeft).toBeGreaterThan(0);
      }
    }
  });

  test('320x568 table pages pass Axe WCAG 2.2 AA and SimulationCard exposes a keyboard-accessible scroll region', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });

    for (const path of ['/es/servicios/analisis-facturas/', '/es/wiki/mercado-libre-vs-pvpc/']) {
      await page.goto(route(path));
      await expect(page.locator('main')).toBeVisible();
      await runAxeScan(page);
    }

    for (const path of ['/es/servicios/analisis-facturas/', '/ca/serveis/bateries-condensadors/']) {
      await page.goto(route(path));
      const simScrollContainer = page
        .locator('main article .overflow-x-auto')
        .filter({ has: page.locator('table') })
        .first();
      await expect(simScrollContainer).toBeVisible();
      await expect(simScrollContainer).toHaveAttribute('tabindex', '0');
      await expect(simScrollContainer).toHaveAttribute('role', 'region');
      const label = await simScrollContainer.getAttribute('aria-label');
      expect(label?.trim().length).toBeGreaterThan(0);
      await expect(simScrollContainer).toHaveAccessibleName(label!);
    }
  });

  test('Keyboard navigation from SkipLink through header, FaqAccordion, ContactRouter, and WikiFilter preserves focus visibility (WCAG 2.4.11)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(route('/es/'));
    await waitForIslandsHydrated(page);

    // First Tab lands on SkipLink and reveals it
    await page.keyboard.press('Tab');
    const skipLink = page.locator('[data-skip-link]');
    await expect(skipLink).toBeFocused();
    const skipBox = await skipLink.boundingBox();
    expect(skipBox).not.toBeNull();
    expect(skipBox!.width).toBeGreaterThan(24);
    expect(skipBox!.height).toBeGreaterThanOrEqual(44);

    // Tab forward through header and into main content checking WCAG 2.4.11
    let sawMainFocus = false;
    for (let i = 0; i < 30; i += 1) {
      await page.keyboard.press('Tab');
      const state = await assertFocusedElementNotObscuredByHeader(page);
      if (state.outsideHeader) {
        sawMainFocus = true;
      }
    }
    expect(sawMainFocus).toBe(true);

    // Shift+Tab back a few steps to verify upward scroll focus is not hidden under sticky header
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('Shift+Tab');
      await assertFocusedElementNotObscuredByHeader(page);
    }

    // Keyboard toggle on FaqAccordion
    const faqTriggers = page.locator('button[aria-expanded]');
    const secondTrigger = faqTriggers.nth(1);
    await secondTrigger.focus();
    await assertFocusedElementNotObscuredByHeader(page);
    const beforeExpanded = await secondTrigger.getAttribute('aria-expanded');
    await page.keyboard.press('Enter');
    const afterExpanded = await secondTrigger.getAttribute('aria-expanded');
    expect(afterExpanded).not.toBe(beforeExpanded);

    // Keyboard interaction on ContactRouter (/es/contacto/)
    await page.goto(route('/es/contacto/'));
    await waitForIslandsHydrated(page);
    const particularBtn = page.getByRole('button', { name: 'Particular / Hogar' });
    await particularBtn.focus();
    await assertFocusedElementNotObscuredByHeader(page);
    await expect(particularBtn).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Space');
    await expect(particularBtn).toHaveAttribute('aria-pressed', 'true');

    // Keyboard interaction on PriceTodayDashboard (/es/precio-hoy/)
    await page.goto(route('/es/precio-hoy/'));
    await waitForIslandsHydrated(page);
    const omieTab = page.getByRole('tab', { name: /Mercado mayorista/i });
    const pvpcTab = page.getByRole('tab', { name: /Tarifa regulada/i });
    await omieTab.focus();
    await assertFocusedElementNotObscuredByHeader(page);
    await expect(omieTab).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(pvpcTab).toHaveAttribute('aria-selected', 'true');

    // Keyboard interaction on WikiFilter (/es/wiki/)
    await page.goto(route('/es/wiki/'));
    await waitForIslandsHydrated(page);
    const pymesBtn = page.getByRole('button', { name: 'PYMES' });
    await pymesBtn.focus();
    await assertFocusedElementNotObscuredByHeader(page);
    await expect(pymesBtn).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Enter');
    await expect(pymesBtn).toHaveAttribute('aria-pressed', 'true');
  });

  test('Interactive controls meet WCAG 2.5.8 target size (>= 24x24 desktop, >= 44px mobile primary/nav) and MobileNavSheet handles Escape focus return', async ({
    page,
  }) => {
    // Desktop target size >= 24x24px on non-inline interactive controls
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const path of ['/es/', '/es/precio-hoy/', '/es/contacto/', '/es/wiki/']) {
      await page.goto(route(path));
      const undersized = await page.evaluate(() => {
        const nodes = Array.from(
          document.querySelectorAll<HTMLElement>(
            'button, [role="button"], summary, header a[href], nav a[href], footer a[href], main a[href].inline-flex',
          ),
        );
        const failures: string[] = [];
        for (const el of nodes) {
          if (el.hasAttribute('data-skip-link')) {
            continue;
          }
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') {
            continue;
          }
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) {
            continue;
          }
          if (rect.width < 24 || rect.height < 24) {
            failures.push(
              `${el.tagName}("${(el.textContent ?? '').trim().slice(0, 30)}"): ${Math.round(rect.width)}x${Math.round(rect.height)}`,
            );
          }
        }
        return failures;
      });
      expect(undersized, `Undersized desktop targets on ${path}`).toEqual([]);
    }

    // Mobile 375x667: primary/mobile buttons >= 44px height & MobileNavSheet Escape focus return
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(route('/es/'));
    await waitForIslandsHydrated(page);

    const mobileUndersized = await page.evaluate(() => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>(
          'button, [role="button"], main a[href].inline-flex, header a[href]',
        ),
      );
      const failures: string[] = [];
      for (const el of nodes) {
        if (el.hasAttribute('data-skip-link')) {
          continue;
        }
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') {
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
          continue;
        }
        if (rect.height < 44 || rect.width < 24) {
          failures.push(
            `${el.tagName}("${(el.textContent ?? '').trim().slice(0, 30)}"): ${Math.round(rect.width)}x${Math.round(rect.height)}`,
          );
        }
      }
      return failures;
    });
    expect(mobileUndersized, 'Undersized mobile primary/nav targets').toEqual([]);

    const menuButton = page.getByRole('button', { name: /abrir menú/i });
    await expect(menuButton).toBeVisible();
    const menuBox = await menuButton.boundingBox();
    expect(menuBox).not.toBeNull();
    expect(menuBox!.width).toBeGreaterThanOrEqual(44);
    expect(menuBox!.height).toBeGreaterThanOrEqual(44);

    await menuButton.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(page.locator('header button[aria-controls]')).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    // Focus should be inside the opened dialog
    const focusInsideDialog = await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]');
      return Boolean(dlg && document.activeElement && dlg.contains(document.activeElement));
    });
    expect(focusInsideDialog).toBe(true);

    // Run Axe WCAG 2.2 AA while MobileNavSheet is open at 375x667
    await runAxeScan(page);

    // Escape closes drawer and returns focus to menuButton
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(menuButton).toBeFocused();
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });

  test('prefers-reduced-motion: reduce passes Axe and renders without stuck hidden elements', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });

    for (const path of ['/es/', '/es/contacto/']) {
      await page.goto(route(path));
      await expect(page.locator('main')).toBeVisible();
      await runAxeScan(page);

      const motionCheck = await page.evaluate(() => {
        const htmlScrollBehavior = window.getComputedStyle(document.documentElement).scrollBehavior;
        const hiddenBlocks = Array.from(
          document.querySelectorAll<HTMLElement>('main section, main article, main h1, main h2'),
        ).filter((el) => {
          const style = window.getComputedStyle(el);
          return style.opacity === '0' || style.visibility === 'hidden';
        });
        return {
          htmlScrollBehavior,
          hiddenCount: hiddenBlocks.length,
        };
      });

      expect(motionCheck.htmlScrollBehavior).toBe('auto');
      expect(motionCheck.hiddenCount).toBe(0);
    }
  });
});
