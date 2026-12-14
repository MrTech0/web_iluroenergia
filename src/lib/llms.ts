import { SITE_CONFIG } from '@/config/site';
import { ROUTE_MAP, withBase, type Locale, type PageKey } from '@/i18n/routes';
import { getWikiArticlePath } from '@/lib/wiki';

export interface LlmsWikiEntry {
  lang: Locale;
  slug: string;
  title: string;
  description: string;
  keyTakeaways: readonly string[];
  bodyPlainText?: string;
}

export interface LlmsRenderOptions {
  siteUrl: string;
  basePath: string;
  articles: readonly LlmsWikiEntry[];
}

export interface WikiCollectionLikeEntry {
  data: {
    lang: Locale;
    slug: string;
    title: string;
    description: string;
    keyTakeaways: readonly string[];
  };
  body?: string;
}

function cleanOrigin(siteUrl: string): string {
  return siteUrl.trim().replace(/\/+$/g, '');
}

function buildAbsoluteUrl(siteUrl: string, path: string, basePath: string): string {
  return `${cleanOrigin(siteUrl)}${withBase(path, basePath)}`;
}

function buildPageUrl(siteUrl: string, key: PageKey, lang: Locale, basePath: string): string {
  return buildAbsoluteUrl(siteUrl, ROUTE_MAP[key][lang], basePath);
}

function buildWikiArticleUrl(
  siteUrl: string,
  lang: Locale,
  slug: string,
  basePath: string,
): string {
  return `${cleanOrigin(siteUrl)}${getWikiArticlePath(lang, slug, basePath)}`;
}

/**
 * Strip basic Markdown syntax into readable plain text for `llms-full.txt`.
 */
export function stripMarkdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[^\n]*\n?|```/g, ''))
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/[*_`~]+/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Map Astro Wiki collection entries into deterministic `LlmsWikiEntry` records.
 */
export function toLlmsWikiEntries(entries: readonly WikiCollectionLikeEntry[]): LlmsWikiEntry[] {
  return [...entries]
    .sort(
      (a, b) => a.data.lang.localeCompare(b.data.lang) || a.data.slug.localeCompare(b.data.slug),
    )
    .map((entry) => ({
      lang: entry.data.lang,
      slug: entry.data.slug,
      title: entry.data.title,
      description: entry.data.description,
      keyTakeaways: entry.data.keyTakeaways,
      ...(entry.body ? { bodyPlainText: stripMarkdownToPlainText(entry.body) } : {}),
    }));
}

function renderPreambleLines(siteUrl: string, basePath: string): string[] {
  const { address } = SITE_CONFIG.contact;
  return [
    `# ${SITE_CONFIG.brandName}`,
    '',
    `> Consultoría energética independiente con sede en ${address.city} (${address.region}) y operativa en toda España para PYMES y particulares. Estudios gratuitos y sin compromiso con acompañamiento de principio a fin en español y catalán.`,
    '',
    `- Sitio en español: ${buildPageUrl(siteUrl, 'home', 'es', basePath)}`,
    `- Lloc en català: ${buildPageUrl(siteUrl, 'home', 'ca', basePath)}`,
    `- Nosotros (ES): ${buildPageUrl(siteUrl, 'about', 'es', basePath)}`,
    `- Nosaltres (CA): ${buildPageUrl(siteUrl, 'about', 'ca', basePath)}`,
    '',
  ];
}

function renderServicesLines(siteUrl: string, basePath: string): string[] {
  return [
    '## Servicios',
    '',
    '- **Análisis gratuito de facturas de luz y gas (servicio interno multicomercializadora):** Estudio gratuito y sin compromiso realizado directamente por Iluro Energía comparando múltiples comercializadoras para PYMES y particulares en toda España (potencia contratada, términos de energía, tarifas fijas o indexadas y revisión de condiciones).',
    `  - ES: ${buildPageUrl(siteUrl, 'analysis', 'es', basePath)}`,
    `  - CA: ${buildPageUrl(siteUrl, 'analysis', 'ca', basePath)}`,
    '- **Baterías de condensadores y energía reactiva (principalmente PYMES):** Estudio inicial gratuito de penalizaciones por reactiva. Dimensionamiento e instalación ejecutados por colaboradores técnicos especializados con acompañamiento de principio a fin por Iluro Energía.',
    `  - ES: ${buildPageUrl(siteUrl, 'capacitors', 'es', basePath)}`,
    `  - CA: ${buildPageUrl(siteUrl, 'capacitors', 'ca', basePath)}`,
    '- **Energía fotovoltaica (PYMES y particulares):** Estudio gratuito y honesto de viabilidad y rentabilidad solar en toda España (valorando con claridad cuándo compensa y cuándo no). Ingeniería e instalación ejecutadas por colaboradores técnicos especializados con acompañamiento de principio a fin.',
    `  - ES: ${buildPageUrl(siteUrl, 'solar', 'es', basePath)}`,
    `  - CA: ${buildPageUrl(siteUrl, 'solar', 'ca', basePath)}`,
    '',
  ];
}

function renderCollaboratorsLines(siteUrl: string, basePath: string): string[] {
  return [
    '## Colaboradores',
    '',
    '- **Red comercial independiente:** Abierta a profesionales dados de alta como autónomo (único requisito), con comisiones en las cuatro líneas de servicio: luz, gas, baterías de condensadores y fotovoltaica.',
    `  - ES: ${buildPageUrl(siteUrl, 'partners', 'es', basePath)}`,
    `  - CA: ${buildPageUrl(siteUrl, 'partners', 'ca', basePath)}`,
    '',
  ];
}

function renderContactLines(siteUrl: string, basePath: string): string[] {
  const { address, email, hours, landline, whatsappDisplay } = SITE_CONFIG.contact;
  return [
    '## Contacto',
    '',
    `- Sede: ${address.street}, ${address.postalCode} ${address.city} (${address.region}, ${address.countryCode}) — operativa en toda España`,
    `- WhatsApp: ${whatsappDisplay}`,
    `- Teléfono fijo: ${landline}`,
    `- Correo electrónico: ${email}`,
    `- Horario de atención: ${hours} (lunes a viernes)`,
    `- Contacto (ES): ${buildPageUrl(siteUrl, 'contact', 'es', basePath)}`,
    `- Contacte (CA): ${buildPageUrl(siteUrl, 'contact', 'ca', basePath)}`,
    `- Aviso legal (ES) / Avís legal (CA): ${buildPageUrl(siteUrl, 'legal', 'es', basePath)} | ${buildPageUrl(siteUrl, 'legal', 'ca', basePath)}`,
    `- Privacidad (ES) / Privacitat (CA): ${buildPageUrl(siteUrl, 'privacy', 'es', basePath)} | ${buildPageUrl(siteUrl, 'privacy', 'ca', basePath)}`,
    '',
  ];
}

function renderWikiSectionLines(opts: LlmsRenderOptions, includeFullBody: boolean): string[] {
  const lines: string[] = [
    '## Wiki',
    '',
    `- Índice Wiki (ES): ${buildPageUrl(opts.siteUrl, 'wiki', 'es', opts.basePath)}`,
    `- Índex Wiki (CA): ${buildPageUrl(opts.siteUrl, 'wiki', 'ca', opts.basePath)}`,
    '',
  ];

  if (opts.articles.length === 0) {
    lines.push('- Guías educativas de energía disponibles en los índices Wiki ES/CA.', '');
    return lines;
  }

  for (const article of opts.articles) {
    const articleUrl = buildWikiArticleUrl(opts.siteUrl, article.lang, article.slug, opts.basePath);
    if (!includeFullBody) {
      lines.push(`- [${article.title}](${articleUrl}) (${article.lang}): ${article.description}`);
      continue;
    }

    lines.push(`### ${article.title} (${article.lang})`);
    lines.push('');
    lines.push(`- URL: ${articleUrl}`);
    lines.push(`- Resumen: ${article.description}`);
    if (article.keyTakeaways.length > 0) {
      lines.push('- Puntos clave:');
      for (const takeaway of article.keyTakeaways) {
        lines.push(`  - ${takeaway}`);
      }
    }
    if (article.bodyPlainText && article.bodyPlainText.trim().length > 0) {
      lines.push('');
      lines.push(article.bodyPlainText.trim());
    }
    lines.push('');
  }

  if (!includeFullBody) {
    lines.push('');
  }

  return lines;
}

/**
 * Render concise `/llms.txt` Markdown summarizing Iluro Energía, delivery model, routes, Wiki, and contact.
 */
export function renderLlmsTxt(opts: LlmsRenderOptions): string {
  return [
    ...renderPreambleLines(opts.siteUrl, opts.basePath),
    ...renderServicesLines(opts.siteUrl, opts.basePath),
    ...renderCollaboratorsLines(opts.siteUrl, opts.basePath),
    ...renderWikiSectionLines(opts, false),
    ...renderContactLines(opts.siteUrl, opts.basePath),
  ].join('\n');
}

/**
 * Render full `/llms-full.txt` Markdown including complete Wiki key takeaways and plain-text bodies.
 */
export function renderLlmsFullTxt(opts: LlmsRenderOptions): string {
  return [
    ...renderPreambleLines(opts.siteUrl, opts.basePath),
    ...renderServicesLines(opts.siteUrl, opts.basePath),
    ...renderCollaboratorsLines(opts.siteUrl, opts.basePath),
    ...renderWikiSectionLines(opts, true),
    ...renderContactLines(opts.siteUrl, opts.basePath),
  ].join('\n');
}

/**
 * Render `/robots.txt`, allowing indexing + Sitemap on production domain and disallowing staging targets.
 */
export function renderRobotsTxt(opts: {
  siteUrl: string;
  basePath: string;
  isProductionDomain: boolean;
}): string {
  if (!opts.isProductionDomain) {
    return ['User-agent: *', 'Disallow: /', ''].join('\n');
  }

  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${buildAbsoluteUrl(opts.siteUrl, '/sitemap-index.xml', opts.basePath)}`,
    `# llms.txt: ${buildAbsoluteUrl(opts.siteUrl, '/llms.txt', opts.basePath)}`,
    '',
  ].join('\n');
}
