import { describe, expect, it } from 'vitest';
import { SITE_CONFIG } from '../../src/config/site';
import {
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderRobotsTxt,
  type LlmsWikiEntry,
} from '../../src/lib/llms';
import { loadMwhPriceSnapshot } from '../../src/lib/mwh-store';
import { checkWikiParity, getWikiArticlePath } from '../../src/lib/wiki';

const SAMPLE_ARTICLES: readonly LlmsWikiEntry[] = [
  {
    lang: 'es',
    slug: 'que-es-el-cups',
    title: 'Qué es el CUPS y dónde encontrarlo en tu factura',
    description: 'Guía práctica para localizar e interpretar el código CUPS de luz y gas.',
    keyTakeaways: [
      'El CUPS identifica tu punto de suministro de forma única en España.',
      'Empieza por ES y tiene entre 20 y 22 caracteres.',
    ],
    bodyPlainText:
      'El Código Universal de Punto de Suministro (CUPS) identifica tu instalación ante cualquier comercializadora o distribuidora.',
  },
  {
    lang: 'ca',
    slug: 'que-es-el-cups',
    title: 'Què és el CUPS i on trobar-lo a la teva factura',
    description: 'Guia pràctica per localitzar i interpretar el codi CUPS de llum i gas.',
    keyTakeaways: [
      'El CUPS identifica el teu punt de subministrament de manera única a Espanya.',
      'Comença per ES i té entre 20 i 22 caràcters.',
    ],
    bodyPlainText:
      'El Codi Universal de Punt de Subministrament (CUPS) identifica la teva instal·lació davant qualsevol comercialitzadora o distribuïdora.',
  },
];

function stripProtocolSlashes(text: string): string {
  return text.replace(/https?:\/\//g, '');
}

describe('renderRobotsTxt', () => {
  it('emits Allow: /, Sitemap, and llms.txt comment on production domain', () => {
    const robots = renderRobotsTxt({
      siteUrl: 'https://www.iluroenergia.com',
      basePath: '/',
      isProductionDomain: true,
    });

    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).not.toContain('Disallow: /');
    expect(robots).toContain('Sitemap: https://www.iluroenergia.com/sitemap-index.xml');
    expect(robots).toContain('# llms.txt: https://www.iluroenergia.com/llms.txt');
  });

  it('emits Disallow: / and omits Allow/Sitemap on staging targets', () => {
    const robots = renderRobotsTxt({
      siteUrl: 'https://example.github.io/',
      basePath: '/web_iluroenergia/',
      isProductionDomain: false,
    });

    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Disallow: /');
    expect(robots).not.toContain('Allow: /');
    expect(robots).not.toContain('Sitemap:');
  });
});

describe('wiki helpers', () => {
  it('builds localized Wiki article paths with normalized basePath and trailing slash', () => {
    expect(getWikiArticlePath('es', 'que-es-el-cups')).toBe('/es/wiki/que-es-el-cups/');
    expect(getWikiArticlePath('ca', '/que-es-el-cups/', '/web_iluroenergia/')).toBe(
      '/web_iluroenergia/ca/wiki/que-es-el-cups/',
    );
  });

  it('reports empty parity issues when es/ca pairs match and slugs are unique per locale', () => {
    const report = checkWikiParity([
      { lang: 'es', translationKey: 'cups-guide', slug: 'cups' },
      { lang: 'ca', translationKey: 'cups-guide', slug: 'cups' },
      { lang: 'es', translationKey: 'reactive-guide', slug: 'energia-reactiva' },
      { lang: 'ca', translationKey: 'reactive-guide', slug: 'energia-reactiva' },
    ]);

    expect(report).toEqual({
      missingInCa: [],
      missingInEs: [],
      duplicateSlugs: [],
    });
  });

  it('detects missing ca counterpart, missing es counterpart, and duplicate slugs within a locale', () => {
    const report = checkWikiParity([
      { lang: 'es', translationKey: 'only-in-es', slug: 'solo-es' },
      { lang: 'ca', translationKey: 'only-in-ca', slug: 'nomes-ca' },
      { lang: 'es', translationKey: 'dup-a', slug: 'repetido' },
      { lang: 'es', translationKey: 'dup-b', slug: 'repetido' },
      { lang: 'ca', translationKey: 'dup-a', slug: 'repetit-a' },
      { lang: 'ca', translationKey: 'dup-b', slug: 'repetit-b' },
    ]);

    expect(report.missingInCa).toEqual(['only-in-es']);
    expect(report.missingInEs).toEqual(['only-in-ca']);
    expect(report.duplicateSlugs).toEqual(['es:repetido']);
  });
});

describe('renderLlmsTxt & renderLlmsFullTxt', () => {
  it('generates structured Markdown with required sections, delivery model, contact info, and bilingual URLs without double slashes', () => {
    const llms = renderLlmsTxt({
      siteUrl: 'https://www.iluroenergia.com/',
      basePath: '/',
      articles: SAMPLE_ARTICLES,
      mwhSnapshot: loadMwhPriceSnapshot(),
    });

    expect(llms).toContain(`# ${SITE_CONFIG.brandName}`);
    expect(llms).toContain('> ');
    expect(llms).toContain('## Servicios');
    expect(llms).toContain('## Precio del MWh hoy (España)');
    expect(llms).toContain('https://www.iluroenergia.com/es/precio-hoy/');
    expect(llms).toContain('https://www.iluroenergia.com/ca/preu-avui/');
    expect(llms).toContain('https://www.iluroenergia.com/datos/precios-mwh.json');
    expect(llms).toContain('OMIE Spot España');
    expect(llms).toContain('PVPC 2.0TD');
    expect(llms).toContain('## Colaboradores');
    expect(llms).toContain('## Wiki');
    expect(llms).toContain('## Contacto');

    expect(llms).toContain('Mataró');
    expect(llms).toContain('España');
    expect(llms).toContain('PYMES');
    expect(llms).toContain('multicomercializadora');
    expect(llms).toContain('colaboradores técnicos especializados');
    expect(llms).toContain('autónomo');
    expect(llms).toContain('baterías');
    expect(llms).toContain('fotovoltaica');

    expect(llms).toContain(SITE_CONFIG.contact.email);
    expect(llms).toContain(SITE_CONFIG.contact.whatsappDisplay);
    expect(llms).toContain(SITE_CONFIG.contact.landline);
    expect(llms).toContain(SITE_CONFIG.contact.hours);

    expect(llms).toContain('https://www.iluroenergia.com/es/');
    expect(llms).toContain('https://www.iluroenergia.com/ca/');
    expect(llms).toContain('https://www.iluroenergia.com/es/servicios/analisis-facturas/');
    expect(llms).toContain('https://www.iluroenergia.com/ca/serveis/analisi-factures/');
    expect(llms).toContain('https://www.iluroenergia.com/es/wiki/que-es-el-cups/');
    expect(llms).toContain('https://www.iluroenergia.com/ca/wiki/que-es-el-cups/');
    expect(stripProtocolSlashes(llms)).not.toContain('//');
  });

  it('applies non-root basePath cleanly and handles empty Wiki articles without double slashes', () => {
    const llms = renderLlmsTxt({
      siteUrl: 'https://example.github.io/',
      basePath: '/web_iluroenergia/',
      articles: [],
    });

    expect(llms).toContain('https://example.github.io/web_iluroenergia/es/');
    expect(llms).toContain('https://example.github.io/web_iluroenergia/ca/');
    expect(llms).toContain('https://example.github.io/web_iluroenergia/es/wiki/');
    expect(llms).toContain('https://example.github.io/web_iluroenergia/ca/wiki/');
    expect(stripProtocolSlashes(llms)).not.toContain('//');
  });

  it('renders full Markdown details including keyTakeaways and bodyPlainText in renderLlmsFullTxt', () => {
    const full = renderLlmsFullTxt({
      siteUrl: 'https://example.github.io',
      basePath: '/web_iluroenergia',
      articles: SAMPLE_ARTICLES,
    });

    expect(full).toContain(`# ${SITE_CONFIG.brandName}`);
    expect(full).toContain('## Servicios');
    expect(full).toContain('## Colaboradores');
    expect(full).toContain('## Wiki');
    expect(full).toContain('## Contacto');
    expect(full).toContain('https://example.github.io/web_iluroenergia/es/wiki/que-es-el-cups/');
    expect(full).toContain('https://example.github.io/web_iluroenergia/ca/wiki/que-es-el-cups/');
    expect(full).toContain(SAMPLE_ARTICLES[0]!.keyTakeaways[0]!);
    expect(full).toContain(SAMPLE_ARTICLES[0]!.bodyPlainText!);
    expect(full).toContain(SAMPLE_ARTICLES[1]!.bodyPlainText!);
    expect(stripProtocolSlashes(full)).not.toContain('//');
  });
});
