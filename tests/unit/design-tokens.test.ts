import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SITE_CONFIG } from '../../src/config/site';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const GLOBAL_CSS_PATH = path.join(ROOT_DIR, 'src/styles/global.css');
const FAVICON_PATH = path.join(ROOT_DIR, 'public/favicon.svg');
const LOGO_ASTRO_PATH = path.join(ROOT_DIR, 'src/components/brand/IluroLogo.astro');
const METHOD_ASTRO_PATH = path.join(ROOT_DIR, 'src/components/brand/MethodDiagram.astro');

function parseHexChannel(hexByte: string): number {
  const value = Number.parseInt(hexByte, 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function getRelativeLuminance(hex: string): number {
  const normalized = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Expected 6-digit hex color, received "${hex}"`);
  }
  const r = parseHexChannel(normalized.slice(0, 2));
  const g = parseHexChannel(normalized.slice(2, 4));
  const b = parseHexChannel(normalized.slice(4, 6));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function parseThemeTokens(css: string): Record<string, string> {
  const themeMatch = /@theme\s*\{([\s\S]*?)\}/.exec(css);
  if (!themeMatch?.[1]) {
    throw new Error('Could not find @theme block in src/styles/global.css');
  }
  const tokens: Record<string, string> = {};
  for (const match of themeMatch[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    const name = match[1];
    const value = match[2];
    if (name && value) {
      tokens[name] = value.trim();
    }
  }
  return tokens;
}

describe('WCAG 2.2 AA design tokens in src/styles/global.css', () => {
  const globalCss = readFileSync(GLOBAL_CSS_PATH, 'utf8');

  it('calculates WCAG 2.x relative luminance contrast ratios accurately', () => {
    expect(getContrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(getContrastRatio('#FAFAF7', '#FAFAF7')).toBeCloseTo(1, 5);
  });

  it('imports self-hosted variable fonts and declares all expected @theme tokens', () => {
    expect(globalCss).toContain("@import '@fontsource-variable/inter'");
    expect(globalCss).toContain("@import '@fontsource-variable/plus-jakarta-sans'");
    expect(globalCss).toContain("@import 'tailwindcss'");

    const tokens = parseThemeTokens(globalCss);
    expect(tokens['--color-bg']?.toUpperCase()).toBe('#FAFAF7');
    expect(tokens['--color-surface']?.toUpperCase()).toBe('#FFFFFF');
    expect(tokens['--color-surface-subtle']?.toUpperCase()).toBe('#F2F1EA');
    expect(tokens['--color-border']?.toUpperCase()).toBe('#DCDAD0');
    expect(tokens['--color-border-strong']?.toUpperCase()).toBe('#75746E');
    expect(tokens['--color-ink']?.toUpperCase()).toBe('#1C1D1B');
    expect(tokens['--color-charcoal']?.toUpperCase()).toBe('#303030');
    expect(tokens['--color-ink-muted']?.toUpperCase()).toBe('#52524E');
    expect(tokens['--color-brand']?.toUpperCase()).toBe('#FDC727');
    expect(tokens['--color-brand-soft']?.toUpperCase()).toBe('#FFF8E1');
    expect(tokens['--color-brand-ink']?.toUpperCase()).toBe('#7D5200');
    expect(tokens['--color-eco']?.toUpperCase()).toBe('#14532D');
    expect(tokens['--font-sans']).toContain('Inter Variable');
    expect(tokens['--font-display']).toContain('Plus Jakarta Sans Variable');
  });

  it('meets WCAG 2.2 AA contrast minimums across all foreground/background token pairs', () => {
    const tokens = parseThemeTokens(globalCss);
    const bg = tokens['--color-bg']!;
    const surface = tokens['--color-surface']!;
    const ink = tokens['--color-ink']!;
    const charcoal = tokens['--color-charcoal']!;
    const inkMuted = tokens['--color-ink-muted']!;
    const brand = tokens['--color-brand']!;
    const brandSoft = tokens['--color-brand-soft']!;
    const brandInk = tokens['--color-brand-ink']!;
    const eco = tokens['--color-eco']!;
    const borderStrong = tokens['--color-border-strong']!;

    expect(getContrastRatio(ink, bg)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(charcoal, bg)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(inkMuted, bg)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(ink, brand)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(brand, charcoal)).toBeGreaterThanOrEqual(3.0);
    expect(getContrastRatio(brandInk, bg)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(brandInk, brandSoft)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(eco, bg)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(borderStrong, bg)).toBeGreaterThanOrEqual(3.0);
    expect(getContrastRatio(borderStrong, surface)).toBeGreaterThanOrEqual(3.0);
  });

  it('includes sticky-header scroll offset, focus-visible ring, and reduced-motion safeguards', () => {
    expect(globalCss).toContain('scroll-padding-top: 5.5rem');
    expect(globalCss).toContain(':focus-visible');
    expect(globalCss).toContain('@media (prefers-reduced-motion: reduce)');
  });
});

describe('SITE_CONFIG confirmed business and contact constants', () => {
  it('exposes verified contact channels, address, legal placeholders, and feature flags', () => {
    expect(SITE_CONFIG.brandName).toBe('Iluro Energía');
    expect(SITE_CONFIG.canonicalOrigin).toBe('https://www.iluroenergia.com');
    expect(SITE_CONFIG.contact.email).toBe('info@iluroenergia.com');
    expect(SITE_CONFIG.contact.whatsappE164).toBe('+34665291075');
    expect(SITE_CONFIG.contact.whatsappDigits).toBe('34665291075');
    expect(SITE_CONFIG.contact.whatsappDisplay).toBe('+34 665 29 10 75');
    expect(SITE_CONFIG.contact.landline).toBe('93 742 40 91');
    expect(SITE_CONFIG.contact.landlineHref).toBe('+34937424091');
    expect(SITE_CONFIG.contact.hours).toBe('08:00–14:00');
    expect(SITE_CONFIG.contact.hoursDisplay).toEqual({
      es: '08:00–14:00 (de lunes a viernes)',
      ca: '08:00–14:00 (de dilluns a divendres)',
    });
    expect(SITE_CONFIG.contact.address).toEqual({
      street: "Carrer d'Esteve Albert, 5",
      postalCode: '08304',
      city: 'Mataró',
      region: 'Barcelona',
      countryCode: 'ES',
    });
    expect(SITE_CONFIG.legal.entityName).toBe('Iluro Energía S.L.');
    expect(SITE_CONFIG.legal.nifPending).toBe(false);
    expect(SITE_CONFIG.legal.nifValue).toBe('B02941060');
    expect(SITE_CONFIG.legal.registryPending).toBe(false);
    expect(SITE_CONFIG.legal.registryValue).toBe(
      'Inscrita en el Registro Mercantil de Barcelona, Tomo 47623, Folio 53, Sección 8ª, Hoja B-557407, Inscripción 1ª',
    );
    expect(SITE_CONFIG.legal.registryDisplay).toEqual({
      es: 'Inscrita en el Registro Mercantil de Barcelona, Tomo 47623, Folio 53, Sección 8ª, Hoja B-557407, Inscripción 1ª',
      ca: 'Inscrita al Registre Mercantil de Barcelona, Tom 47623, Foli 53, Secció 8a, Full B-557407, Inscripció 1a',
    });
    expect(SITE_CONFIG.features.testimonialsEnabled).toBe(false);
  });
});

describe('public/favicon.svg and brand SVG components', () => {
  it('ships public/favicon.svg as a lightweight vectorized brand SVG under 3 KB', () => {
    const svg = readFileSync(FAVICON_PATH, 'utf8');
    const size = statSync(FAVICON_PATH).size;

    expect(svg).toContain('<svg');
    expect(svg.toUpperCase()).toContain('#FDC727');
    expect(svg.toUpperCase()).toContain('#F0C65A');
    expect(svg).toContain('#303030');
    expect(size).toBeLessThan(3072);
  });

  it('authors IluroLogo.astro with vectorized puzzle bulb < 3 KB, decorative toggle, and reduced-motion styles', () => {
    const logoSource = readFileSync(LOGO_ASTRO_PATH, 'utf8');

    expect(logoSource).toContain('<title>Iluro Energía</title>');
    expect(logoSource).toContain("aria-hidden={decorative ? 'true' : undefined}");
    expect(logoSource).toContain("role={decorative ? undefined : 'img'}");
    expect(logoSource).toContain('#FDC727');
    expect(logoSource).toContain('#F0C65A');
    expect(logoSource).toContain('#303030');
    expect(logoSource).toContain('@media (prefers-reduced-motion: reduce)');

    const svgBlock = /<svg[\s\S]*?<\/svg>/.exec(logoSource)?.[0] ?? '';
    expect(svgBlock).toContain('viewBox="0 0 88 128"');
    expect(Buffer.byteLength(svgBlock, 'utf8')).toBeLessThan(3072);
  });

  it('authors MethodDiagram.astro decoupled from i18n with decorative default and optional semantic steps', () => {
    const methodSource = readFileSync(METHOD_ASTRO_PATH, 'utf8');

    expect(methodSource).toContain('decorative = true');
    expect(methodSource).toContain('steps?: readonly MethodDiagramStep[]');
    expect(methodSource).toContain('@media (prefers-reduced-motion: reduce)');
    expect(methodSource).not.toContain('src/i18n');
    expect(methodSource).toContain('<ol');
  });
});
