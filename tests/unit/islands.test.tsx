import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactRouter } from '../../src/components/islands/ContactRouter';
import { FaqAccordion } from '../../src/components/islands/FaqAccordion';
import { LanguageSwitcher } from '../../src/components/islands/LanguageSwitcher';
import { MobileNavSheet } from '../../src/components/islands/MobileNavSheet';
import { WikiFilter, type WikiIndexItem } from '../../src/components/islands/WikiFilter';
import { Button } from '../../src/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../src/components/ui/tabs';
import { SITE_CONFIG } from '../../src/config/site';
import { LANG_STORAGE_KEY } from '../../src/i18n/detect-language';
import { ca } from '../../src/i18n/locales/ca';
import { es } from '../../src/i18n/locales/es';

const ORIGINAL_CLIPBOARD_DESCRIPTOR = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

const SAMPLE_WIKI_ITEMS: readonly WikiIndexItem[] = [
  {
    slug: 'entender-factura-luz',
    href: '/es/wiki/entender-factura-luz/',
    title: 'Cómo entender tu factura de la luz',
    description: 'Potencia, energía consumida, peajes e impuestos explicados paso a paso.',
    category: 'facturas',
    audience: 'todos',
    readingTimeMinutes: 5,
    categoryLabel: es.wikiPage.filter.categories.facturas,
    audienceLabel: es.wikiPage.filter.audiences.todos,
  },
  {
    slug: 'energia-reactiva',
    href: '/es/wiki/energia-reactiva/',
    title: 'Qué es la energía reactiva en empresas',
    description: 'Cómo detectar recargos por reactiva y cuándo conviene batería de condensadores.',
    category: 'reactiva',
    audience: 'pymes',
    readingTimeMinutes: 4,
    categoryLabel: es.wikiPage.filter.categories.reactiva,
    audienceLabel: es.wikiPage.filter.audiences.pymes,
  },
  {
    slug: 'placas-solares-vivienda',
    href: '/es/wiki/placas-solares-vivienda/',
    title: 'Cuándo compensa instalar placas solares en casa',
    description: 'Análisis honesto de orientación, consumo diurno y retorno en vivienda.',
    category: 'solar',
    audience: 'particulares',
    readingTimeMinutes: 6,
    categoryLabel: es.wikiPage.filter.categories.solar,
    audienceLabel: es.wikiPage.filter.audiences.particulares,
  },
  {
    slug: 'pvpc-vs-mercado-libre',
    href: '/es/wiki/pvpc-vs-mercado-libre/',
    title: 'Mercado libre frente a PVPC',
    description: 'Diferencias clave entre tarifa regulada y ofertas de mercado libre.',
    category: 'mercado',
    audience: 'todos',
    readingTimeMinutes: 5,
    categoryLabel: es.wikiPage.filter.categories.mercado,
    audienceLabel: es.wikiPage.filter.audiences.todos,
  },
];

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  if (ORIGINAL_CLIPBOARD_DESCRIPTOR) {
    Object.defineProperty(navigator, 'clipboard', ORIGINAL_CLIPBOARD_DESCRIPTOR);
  } else {
    Reflect.deleteProperty(navigator, 'clipboard');
  }
  vi.restoreAllMocks();
});

describe('ContactRouter island', () => {
  it('renders valid progressive-enhancement wa.me, mailto:, and tel: links before any interaction', () => {
    render(<ContactRouter lang="es" copy={es.contactRouter} privacyHref="/es/privacidad/" />);

    const whatsappLink = screen.getByRole('link', {
      name: new RegExp(es.contactRouter.whatsappLabel, 'i'),
    });
    const emailLink = screen.getByRole('link', {
      name: new RegExp(es.contactRouter.emailLabel, 'i'),
    });
    const phoneLink = screen.getByRole('link', {
      name: new RegExp(es.contactRouter.phoneLabel, 'i'),
    });
    const privacyLink = screen.getByRole('link', {
      name: new RegExp(es.contactRouter.privacyLinkLabel, 'i'),
    });

    expect(whatsappLink).toHaveAttribute(
      'href',
      expect.stringMatching(
        new RegExp(`^https://wa\\.me/${SITE_CONFIG.contact.whatsappDigits}\\?text=`),
      ),
    );
    expect(emailLink).toHaveAttribute(
      'href',
      expect.stringMatching(new RegExp(`^mailto:${SITE_CONFIG.contact.email}\\?subject=`)),
    );
    expect(emailLink.getAttribute('href')).not.toContain('+');
    expect(phoneLink).toHaveAttribute('href', `tel:${SITE_CONFIG.contact.landlineHref}`);
    expect(privacyLink).toHaveAttribute('href', '/es/privacidad/');
    expect(screen.getByText(new RegExp(SITE_CONFIG.contact.hours))).toBeInTheDocument();
  });

  it('updates WhatsApp and mailto hrefs with localized Spanish and Catalan messages when selecting profile and topic', async () => {
    const user = userEvent.setup();

    const { rerender } = render(
      <ContactRouter lang="es" copy={es.contactRouter} privacyHref="/es/privacidad/" />,
    );

    const particularBtn = screen.getByRole('button', {
      name: es.contactRouter.profiles.particular,
    });
    const pymeBtn = screen.getByRole('button', { name: es.contactRouter.profiles.pyme });
    const pvBtn = screen.getByRole('button', { name: es.contactRouter.topics.fotovoltaica });
    const facturaBtn = screen.getByRole('button', { name: es.contactRouter.topics.factura });

    expect(pymeBtn).toHaveAttribute('aria-pressed', 'true');
    expect(particularBtn).toHaveAttribute('aria-pressed', 'false');
    expect(facturaBtn).toHaveAttribute('aria-pressed', 'true');
    expect(pvBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(particularBtn);
    await user.click(pvBtn);

    expect(particularBtn).toHaveAttribute('aria-pressed', 'true');
    expect(pymeBtn).toHaveAttribute('aria-pressed', 'false');
    expect(pvBtn).toHaveAttribute('aria-pressed', 'true');
    expect(facturaBtn).toHaveAttribute('aria-pressed', 'false');

    const esWaHref = screen
      .getByRole('link', { name: new RegExp(es.contactRouter.whatsappLabel, 'i') })
      .getAttribute('href')!;
    const esMailHref = screen
      .getByRole('link', { name: new RegExp(es.contactRouter.emailLabel, 'i') })
      .getAttribute('href')!;

    expect(decodeURIComponent(esWaHref)).toContain('Os escribo como particular.');
    expect(decodeURIComponent(esWaHref)).toContain('fotovoltaica');
    expect(decodeURIComponent(esMailHref)).toContain('Particular');
    expect(decodeURIComponent(esMailHref).toLowerCase()).toContain('fotovoltaica');

    rerender(
      <ContactRouter
        lang="ca"
        defaultProfile="colaborador"
        defaultTopic="colaboracion"
        copy={ca.contactRouter}
        privacyHref="/ca/privacitat/"
      />,
    );

    const caParticularBtn = screen.getByRole('button', {
      name: ca.contactRouter.profiles.particular,
    });
    const caPvBtn = screen.getByRole('button', { name: ca.contactRouter.topics.fotovoltaica });

    await user.click(caParticularBtn);
    await user.click(caPvBtn);

    expect(caParticularBtn).toHaveAttribute('aria-pressed', 'true');
    expect(caPvBtn).toHaveAttribute('aria-pressed', 'true');

    const caWaHref = screen
      .getByRole('link', { name: new RegExp(ca.contactRouter.whatsappLabel, 'i') })
      .getAttribute('href')!;
    const caMailHref = screen
      .getByRole('link', { name: new RegExp(ca.contactRouter.emailLabel, 'i') })
      .getAttribute('href')!;
    expect(decodeURIComponent(caWaHref)).toContain('Us escric com a particular.');
    expect(decodeURIComponent(caWaHref)).toContain('fotovoltaica');
    expect(decodeURIComponent(caMailHref)).toContain('Particular');
    expect(decodeURIComponent(caMailHref)).toContain('Iluro Energía');
  });

  it('copies email to clipboard and announces success and fallback errors in an aria-live="polite" region', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    const { rerender } = render(
      <ContactRouter lang="es" copy={es.contactRouter} privacyHref="/es/privacidad/" />,
    );

    const copyButton = screen.getByRole('button', { name: es.contactRouter.copyEmailLabel });
    await user.click(copyButton);

    expect(writeTextMock).toHaveBeenCalledWith(SITE_CONFIG.contact.email);
    const liveStatus = await screen.findByRole('status');
    expect(liveStatus).toHaveAttribute('aria-live', 'polite');
    expect(liveStatus).toHaveTextContent(es.contactRouter.emailCopiedLabel);

    writeTextMock.mockRejectedValueOnce(new Error('Clipboard blocked'));
    await user.click(copyButton);

    await waitFor(() => {
      expect(liveStatus).toHaveTextContent(
        `No se pudo copiar automáticamente; copia ${SITE_CONFIG.contact.email}.`,
      );
    });

    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });
    rerender(<ContactRouter lang="ca" copy={ca.contactRouter} privacyHref="/ca/privacitat/" />);
    const caCopyButton = screen.getByRole('button', { name: ca.contactRouter.copyEmailLabel });
    await user.click(caCopyButton);
    expect(liveStatus).toHaveTextContent(
      `No s’ha pogut copiar automàticament; copia ${SITE_CONFIG.contact.email}.`,
    );
  });
});

describe('LanguageSwitcher island', () => {
  it('marks alternate language link with lang attribute per WCAG 3.1.2 and persists preference on click', async () => {
    const user = userEvent.setup();

    const { rerender } = render(
      <LanguageSwitcher
        currentLang="es"
        alternateLang="ca"
        alternateHref="/ca/contacto/"
        labelEs={es.switchLanguage.currentLabel}
        labelCa={es.switchLanguage.label}
        ariaLabel={es.switchLanguage.ariaLabel}
      />,
    );

    const activeSpan = screen.getByText(es.switchLanguage.currentLabel);
    expect(activeSpan).toHaveAttribute('lang', 'es');

    const alternateLink = screen.getByRole('link', { name: es.switchLanguage.label });
    expect(alternateLink).toHaveAttribute('lang', 'ca');
    expect(alternateLink).toHaveAttribute('href', '/ca/contacto/');

    alternateLink.addEventListener('click', (event) => {
      event.preventDefault();
    });
    await user.click(alternateLink);

    expect(window.localStorage.getItem(LANG_STORAGE_KEY)).toBe('ca');

    rerender(
      <LanguageSwitcher
        currentLang="ca"
        alternateLang="es"
        alternateHref="/es/contacto/"
        labelEs={ca.switchLanguage.label}
        labelCa={ca.switchLanguage.currentLabel}
        ariaLabel={ca.switchLanguage.ariaLabel}
      />,
    );

    const esLink = screen.getByRole('link', { name: ca.switchLanguage.label });
    expect(esLink).toHaveAttribute('lang', 'es');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    esLink.addEventListener('click', (event) => {
      event.preventDefault();
    });
    await expect(user.click(esLink)).resolves.toBeUndefined();

    const lightNav = screen.getByRole('navigation');
    expect(lightNav).not.toHaveAttribute('data-surface');

    rerender(
      <LanguageSwitcher
        currentLang="es"
        alternateLang="ca"
        alternateHref="/ca/contacto/"
        labelEs={es.switchLanguage.currentLabel}
        labelCa={es.switchLanguage.label}
        ariaLabel={es.switchLanguage.ariaLabel}
        variant="dark"
      />,
    );

    const darkNav = screen.getByRole('navigation');
    expect(darkNav).toHaveAttribute('data-surface', 'dark');
  });
});

describe('FaqAccordion island', () => {
  it('toggles items via Enter and Space keys and updates aria-expanded accurately', async () => {
    const user = userEvent.setup();

    render(<FaqAccordion items={es.homeFaq.items} />);

    const firstQuestion = es.homeFaq.items[0]!.question;
    const secondQuestion = es.homeFaq.items[1]!.question;
    const firstTrigger = screen.getByRole('button', { name: firstQuestion });
    const secondTrigger = screen.getByRole('button', { name: secondQuestion });

    expect(firstTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(secondTrigger).toHaveAttribute('aria-expanded', 'false');

    firstTrigger.focus();
    await user.keyboard('{Enter}');
    expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(es.homeFaq.items[0]!.answer)).toBeVisible();

    await user.keyboard(' ');
    expect(firstTrigger).toHaveAttribute('aria-expanded', 'false');

    secondTrigger.focus();
    await user.keyboard(' ');
    expect(secondTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(es.homeFaq.items[1]!.answer)).toBeVisible();
  });
});

describe('WikiFilter island', () => {
  it('filters cards by audience and category, announces counts via aria-live="polite", and supports empty state reset', async () => {
    const user = userEvent.setup();

    render(
      <WikiFilter
        articles={SAMPLE_WIKI_ITEMS}
        labels={{
          ...es.wikiPage.filter,
          readArticleLabel: es.wikiPreview.readArticleLabel,
          minuteReadSuffix: es.wikiPreview.minuteReadSuffix,
        }}
      />,
    );

    const statusRegion = screen.getByRole('status');
    expect(statusRegion).toHaveAttribute('aria-live', 'polite');
    expect(statusRegion).toHaveTextContent(`4 ${es.wikiPage.filter.resultsCountPlural}`);

    await user.click(screen.getByRole('button', { name: es.wikiPage.filter.audiences.pymes }));
    expect(statusRegion).toHaveTextContent(`3 ${es.wikiPage.filter.resultsCountPlural}`);
    expect(
      screen.queryByText('Cuándo compensa instalar placas solares en casa'),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: es.wikiPage.filter.categories.reactiva }));
    expect(statusRegion).toHaveTextContent(`1 ${es.wikiPage.filter.resultsCountSingular}`);
    expect(screen.getByText('Qué es la energía reactiva en empresas')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: es.wikiPage.filter.audiences.particulares }),
    );
    expect(statusRegion).toHaveTextContent(`0 ${es.wikiPage.filter.resultsCountPlural}`);
    expect(screen.getByText(es.wikiPage.filter.emptyStateText)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: es.wikiPage.filter.resetLabel }));
    expect(statusRegion).toHaveTextContent(`4 ${es.wikiPage.filter.resultsCountPlural}`);
    expect(screen.getByText('Qué es la energía reactiva en empresas')).toBeInTheDocument();
  });
});

describe('MobileNavSheet island', () => {
  it('opens via trigger button, moves focus inside dialog, closes on Escape, and restores focus', async () => {
    const user = userEvent.setup();

    render(
      <MobileNavSheet
        lang="es"
        navLinks={[
          { label: es.nav.home, href: '/es/', current: true },
          { label: es.nav.wiki, href: '/es/wiki/' },
          { label: es.nav.contact, href: '/es/contacto/' },
        ]}
        alternateHref="/ca/"
        alternateLabel={es.switchLanguage.label}
        alternateLang="ca"
        ctaLabel={es.nav.primaryCta}
        ctaHref="/es/contacto/"
        menuButtonLabel={es.common.menuOpenLabel}
        closeLabel={es.common.menuCloseLabel}
      />,
    );

    const openButton = screen.getByRole('button', { name: es.common.menuOpenLabel });
    expect(openButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(openButton);

    const dialog = await screen.findByRole('dialog');
    expect(openButton).toHaveAttribute('aria-expanded', 'true');
    expect(dialog.contains(document.activeElement)).toBe(true);

    const langLink = within(dialog).getByRole('link', { name: es.switchLanguage.label });
    expect(langLink).toHaveAttribute('lang', 'ca');
    expect(langLink).toHaveAttribute('href', '/ca/');

    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(openButton).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(openButton);
  });
});

describe('Button and Tabs primitives', () => {
  it('enforces minimum 44px width and non-overriding not-focus-visible shadow classes on Button and TabsTrigger', () => {
    render(
      <React.StrictMode>
        <div>
          <Button size="sm">OK</Button>
          <Button variant="secondary" size="sm">
            Secundario
          </Button>
          <Tabs defaultValue="a">
            <TabsList aria-label="Opciones">
              <TabsTrigger value="a">Opción A</TabsTrigger>
              <TabsTrigger value="b">Opción B</TabsTrigger>
            </TabsList>
            <TabsContent value="a">Contenido A</TabsContent>
            <TabsContent value="b">Contenido B</TabsContent>
          </Tabs>
        </div>
      </React.StrictMode>,
    );

    const okButton = screen.getByRole('button', { name: 'OK' });
    const secButton = screen.getByRole('button', { name: 'Secundario' });
    const okClasses = okButton.className.split(/\s+/);
    const secClasses = secButton.className.split(/\s+/);

    expect(okButton).toHaveClass('min-h-11', 'min-w-11', 'not-focus-visible:shadow-xs');
    expect(okClasses).not.toContain('shadow-xs');
    expect(okButton.className).not.toContain('focus-visible:shadow-[');

    expect(secButton).toHaveClass('min-h-11', 'min-w-11', 'not-focus-visible:shadow-xs');
    expect(secClasses).not.toContain('shadow-xs');
    expect(secButton.className).not.toContain('focus-visible:shadow-[');

    const tabA = screen.getByRole('tab', { name: 'Opción A' });
    const tabClasses = tabA.className.split(/\s+/);
    expect(tabA).toHaveClass(
      'min-h-11',
      'min-w-11',
      'data-[state=active]:not-focus-visible:shadow-xs',
    );
    expect(tabClasses).not.toContain('shadow-xs');
    expect(tabClasses).not.toContain('data-[state=active]:shadow-xs');
    expect(tabA.className).not.toContain('focus-visible:shadow-[');
  });

  it('switches tab panels cleanly via keyboard arrow navigation', async () => {
    const user = userEvent.setup();

    render(
      <React.StrictMode>
        <Tabs defaultValue="a">
          <TabsList aria-label="Opciones">
            <TabsTrigger value="a">Opción A</TabsTrigger>
            <TabsTrigger value="b">Opción B</TabsTrigger>
          </TabsList>
          <TabsContent value="a">Contenido A</TabsContent>
          <TabsContent value="b">Contenido B</TabsContent>
        </Tabs>
      </React.StrictMode>,
    );

    const tabA = screen.getByRole('tab', { name: 'Opción A' });
    const tabB = screen.getByRole('tab', { name: 'Opción B' });
    expect(tabA).toHaveAttribute('aria-selected', 'true');

    tabA.focus();
    await user.keyboard('{ArrowRight}');
    expect(tabB).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Contenido B')).toBeVisible();
  });
});
