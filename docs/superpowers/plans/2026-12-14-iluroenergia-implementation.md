# Iluro Energía Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the bilingual (`es-ES` / `ca`), WCAG 2.2 Level AA compliant, AI-indexable static corporate website and Energy Wiki for Iluro Energía (`https://www.iluroenergia.com`) hosted on GitHub Pages.

**Architecture:** Astro static site generation (`output: 'static'`, `trailingSlash: 'always'`) with Tailwind CSS v4 (`@tailwindcss/vite`), self-hosted variable fonts (`@fontsource-variable/*`), minimal React interactive islands using `shadcn/ui` primitives, Astro Content Collections (`glob()` loader + Zod) for bilingual Wiki guides, and automated `llms.txt`, `sitemap-index.xml`, `robots.txt`, and `Schema.org` JSON-LD outputs. Root `/` renders complete Spanish HTML as a crawlable fallback while running a synchronous `<script is:inline>` device-language detector before paint to route Catalan devices to `/ca/` and others to `/es/`.

**Tech Stack:** `pnpm`, `Astro`, `TypeScript` (strict), `Tailwind CSS v4`, `React` (`@astrojs/react`), `shadcn/ui`, `lucide-react`, `@astrojs/sitemap`, `@fontsource-variable/inter`, `@fontsource-variable/plus-jakarta-sans`, `Oxlint` + `oxlint-tailwindcss`, `Oxfmt` + `@astrojs/compiler-rs`, `Vitest` + `@testing-library/react` + `jsdom`, `Playwright` + `@axe-core/playwright`.

**Spec:** `docs/superpowers/specs/2026-12-14-iluroenergia-design.md`

---

## Global Constraints

- **Package manager:** `pnpm` exclusively (`packageManager` + `only-allow pnpm` / CI `--frozen-lockfile`); never install via `npm` or `yarn`.
- **Hosting & URLs:** 100% static output for GitHub Pages; production canonical domain `https://www.iluroenergia.com`; staging preview support via env `SITE_URL` + `BASE_PATH` (`withBase()`); emit `dist/CNAME` (`www.iluroenergia.com`) **only** when `SITE_URL === 'https://www.iluroenergia.com'` and `BASE_PATH === '/'`, and emit `noindex` + `Disallow: /` in `robots.txt` otherwise.
- **Languages:** 100% translated into Spanish (`es-ES`) and Catalan (`ca`); typed TS dictionary parity and 1:1 `translationKey` Wiki parity enforced in CI.
- **Confirmed contact constants (`src/config/site.ts`):** `email: 'info@iluroenergia.com'`, `whatsappE164: '+34665291075'`, `whatsappDisplay: '+34 665 29 10 75'`, `hours: '08:00–14:00'`, `landline: '93 742 40 91'`, `address: "Carrer d'Esteve Albert, 5, 08304 Mataró, Barcelona"`; legal constants (`legalName`, `nif`, `registryDetails`) explicitly flagged as pre-launch configuration constants in `site.ts` and validated by tests/UI without inventing fake NIFs or registry numbers.
- **Delivery model accuracy:** Electricity & gas advisory/analysis is executed 100% in-house by Iluro Energía as an independent multi-retailer consultancy; capacitor banks (primarily PYMES/businesses) and PV feasibility/installation rely on specialized technical collaborators with Iluro Energía accompanying the client start-to-finish; all initial studies are free and no-obligation; independent collaborator commissions apply to all 4 lines (`luz`, `gas`, `baterias`, `fotovoltaica`) with `autónomo` registration as sole requirement.
- **Honesty & privacy:** Zero web forms, zero PDF uploads on web, zero Calendly, zero analytics/tracking cookies, zero external font/icon CDNs, zero fabricated testimonials/case studies/stock team photos; all numeric examples labeled explicitly as illustrative simulations (`Ejemplo orientativo / Simulación tipo` / `Exemple orientatiu / Simulació tipus`).
- **Animation & accessibility:** Zero `GSAP`; use Tailwind CSS v4 utilities, native CSS (`@media (prefers-reduced-motion: reduce)`), lightweight SVG, and `<ClientRouter />` (`astro:transitions`). Minimum **WCAG 2.2 Level AA** verified by `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), keyboard tests, `320px` reflow, and `24x24px` (mobile `44x44px`) target sizes. Follow `modern-web-guidance` patterns when writing HTML/CSS/interactive DOM code.

## Review Focus

1. **Staging `BASE_PATH` vs production `/`:** All internal links, `<script is:inline>` language redirect on `/`, `404.html` navigation, `llms.txt` URLs, `robots.txt` Sitemap URL, and `favicon.svg` break if `BASE_PATH=/web_iluroenergia/` is omitted or double-slashed, or if `dist/CNAME` is emitted in staging. (Pinned in Task 1, Task 3, Task 5, Task 12.)
2. **Device language detection & `localStorage` resilience:** `navigator.languages = ['ca-ES', 'es-ES']`, `['ca-AD']`, `['es-ES']`, `['en-US']`, `[]`, manual `localStorage` override, and `localStorage` throwing `SecurityError` in private browsing must never crash or trap a user in the wrong locale. (Pinned in Task 3, Task 12.)
3. **Bilingual parity & broken route drift:** Missing `ca` or `es` translation keys, orphan `translationKey` in `src/content/wiki/`, or asymmetric `ROUTES` entries silently produce 404s on language switch or broken `hreflang` pairs. (Pinned in Task 3, Task 5, Task 10.)
4. **Contact link encoding & progressive enhancement:** Catalan middots (`l·l`), accents (`à`, `ò`, `ó`), spaces, and quotes inside `ContactRouter` must produce valid RFC-compliant `wa.me` / `mailto:` / `tel:` links rendered already in static HTML before React hydration. (Pinned in Task 4, Task 6.)
5. **WCAG 2.2 AA real-browser hazards:** Focus obscured behind sticky header (`2.4.11`), interactive target size < `24px` (`2.5.8`), horizontal overflow at `320px` viewport (`1.4.10`), keyboard trap or missing Escape return focus in `MobileNavSheet` / `WikiFilter` / `FaqAccordion`, and motion active under `prefers-reduced-motion: reduce`. (Pinned in Task 6, Task 7, Task 12.)

---

## File Structure

- `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `.oxlintrc.json`, `.oxfmtrc.json`, `components.json` — Toolchain, env-aware Astro build + conditional `dist/CNAME`, strict TypeScript, Oxc lint/format, Vitest & Playwright harnesses.
- `src/config/site.ts` — Single typed source of truth for brand, domain, confirmed contact channels, hours, legal placeholder markers, and feature flags (`testimonialsEnabled: false`).
- `src/styles/global.css` — Tailwind CSS v4 `@import "tailwindcss"`, `@theme` design tokens, verified WCAG 2.2 AA palette, high-contrast dual focus ring, `scroll-padding-top`, and `prefers-reduced-motion` safeguards.
- `src/components/brand/IluroLogo.astro`, `public/favicon.svg`, `src/components/brand/MethodDiagram.astro` — Faithfully vectorized puzzle lightbulb logo (`#FDC727`, `#F0C65A`, `#303030`) and technical process SVGs.
- `src/i18n/routes.ts`, `src/i18n/detect-language.ts`, `src/i18n/locales/types.ts`, `src/i18n/locales/es.ts`, `src/i18n/locales/ca.ts` — Bidirectional route registry, `withBase()`, pure device language detection, and strictly typed UI dictionaries.
- `src/lib/contact-links.ts`, `src/lib/schema.ts`, `src/lib/llms.ts`, `src/lib/utils.ts` — Pure builders for contextual `wa.me`/`mailto:`/`tel:` links, `Schema.org` JSON-LD payloads, `/llms.txt` & `/llms-full.txt`, and `cn()`.
- `src/content.config.ts`, `src/lib/wiki.ts`, `src/content/wiki/{es,ca}/*.md` — Astro 5 `glob()` Zod collection and 6 paired foundational Wiki guides (`12` Markdown files).
- `src/components/ui/*.tsx`, `src/components/islands/{MobileNavSheet,LanguageSwitcher,FaqAccordion,ContactRouter,WikiFilter}.tsx` — `shadcn/ui` primitives and accessible React islands.
- `src/layouts/{BaseLayout,WikiArticleLayout}.astro`, `src/components/layout/{SEOHead,Header,Footer,SkipLink}.astro`, `src/components/sections/*.astro` — Semantic HTML5 shell, navigation, reusable sections, and layouts.
- `src/pages/{index,404}.astro`, `src/pages/{llms.txt,llms-full.txt,robots.txt}.ts`, `src/pages/es/**/*.astro`, `src/pages/ca/**/*.astro` — Static endpoints, auto-detect root, bilingual `404.html`, and all 12 static pages plus 6 Wiki article routes per locale.
- `tests/unit/**/*.test.{ts,tsx}`, `tests/e2e/**/*.spec.ts`, `.github/workflows/deploy.yml` — Unit tests, Playwright + `@axe-core/playwright` WCAG 2.2 AA suite, and CI/CD deployment pipeline.

---

### Task 1: Project Scaffolding, Toolchain Config & Conditional `CNAME` Integration

**Files:**
- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `.oxlintrc.json`
- Create: `.oxfmtrc.json`
- Create: `src/lib/build-env.ts`
- Create: `src/pages/index.astro` (minimal placeholder for Task 1 build smoke verification)
- Create: `src/styles/global.css` (minimal `@import "tailwindcss";` placeholder)
- Test: `tests/unit/build-env.test.ts`

**Interfaces:**
- Produces in `src/lib/build-env.ts`:
  - `export interface BuildEnv { siteUrl: string; basePath: string; isProductionDomain: boolean }`
  - `export function resolveBuildEnv(env?: Record<string, string | undefined>): BuildEnv`
  - `export function normalizeBasePath(raw?: string): string` (always returns leading & trailing `/`, e.g. `/` or `/web_iluroenergia/`)

- [ ] **Step 1: Write the failing test for environment resolution and `CNAME` production gating**

Create `tests/unit/build-env.test.ts` testing `resolveBuildEnv`:
- defaults (`{}`) -> `{ siteUrl: 'https://www.iluroenergia.com', basePath: '/', isProductionDomain: true }`
- staging subpath (`{ SITE_URL: 'https://org.github.io', BASE_PATH: 'web_iluroenergia' }`) -> `{ siteUrl: 'https://org.github.io', basePath: '/web_iluroenergia/', isProductionDomain: false }`
- `normalizeBasePath('/foo') === '/foo/'`, `normalizeBasePath('') === '/'`, `normalizeBasePath('/') === '/'`.

- [ ] **Step 2: Initialize `package.json` and install dependencies via `pnpm` only**

Run `pnpm init`, configure `"packageManager"`, `"engines": { "node": ">=22" }`, scripts (`dev`, `build`, `preview`, `check`, `lint`, `format`, `format:check`, `test`, `test:e2e`), and install runtime (`astro`, `@astrojs/react`, `@astrojs/sitemap`, `react`, `react-dom`, `lucide-react`, `@fontsource-variable/inter`, `@fontsource-variable/plus-jakarta-sans`, `clsx`, `tailwind-merge`, `class-variance-authority`) and devDependencies (`tailwindcss`, `@tailwindcss/vite`, `@types/react`, `@types/react-dom`, `typescript`, `oxlint`, `oxlint-tailwindcss`, `oxfmt`, `@astrojs/compiler-rs`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `@playwright/test`, `@axe-core/playwright`, `only-allow`).
Run: `pnpm exec playwright install chromium` to install the Chromium browser binary for E2E and accessibility runs.

- [ ] **Step 3: Run failing unit test to verify Vitest boots**

Run: `pnpm test tests/unit/build-env.test.ts`
Expected: FAIL because `src/lib/build-env.ts` does not exist yet.

- [ ] **Step 4: Implement `src/lib/build-env.ts` and tool configuration files**

- Implement `normalizeBasePath` and `resolveBuildEnv` in `src/lib/build-env.ts`.
- Configure `astro.config.mjs` with `output: 'static'`, `trailingSlash: 'always'`, `site: buildEnv.siteUrl`, `base: buildEnv.basePath`, `i18n: { locales: ['es', 'ca'], defaultLocale: 'es', routing: { prefixDefaultLocale: true } }`, `integrations: [react(), sitemap(), conditionalCnameIntegration(buildEnv)]` (hook `astro:build:done` writes `dist/CNAME` containing `www.iluroenergia.com` **only** when `buildEnv.isProductionDomain` is `true`), and `vite: { plugins: [tailwindcss()] }`.
- Configure `tsconfig.json` extending `astro/tsconfigs/strict` with `noUncheckedIndexedAccess: true`, `jsx: 'react-jsx'`, `jsxImportSource: 'react'`, `@/*` -> `./src/*`.
- Configure `.oxlintrc.json` with `oxlint-tailwindcss` (`entryPoint: 'src/styles/global.css'`) and strict `correctness` / `jsx-a11y` rules, `.oxfmtrc.json` with `"astro": true`, `vitest.config.ts` via `getViteConfig` (`environment: 'jsdom'`), and `playwright.config.ts` (`webServer: 'pnpm preview --port 4321'`).

- [ ] **Step 5: Run all toolchain checks (`format:check`, `lint`, `check`, `test`, `build`)**

Run: `pnpm test tests/unit/build-env.test.ts` -> PASS.
Run: `pnpm format:check; pnpm lint; pnpm check; pnpm build` -> all PASS cleanly, and verify `dist/CNAME` exists on default prod build while `BASE_PATH=/web_iluroenergia/ SITE_URL=https://example.github.io pnpm build` produces `dist/` **without** `dist/CNAME`.

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml astro.config.mjs tsconfig.json vitest.config.ts playwright.config.ts .oxlintrc.json .oxfmtrc.json src/lib/build-env.ts src/pages/index.astro src/styles/global.css tests/unit/build-env.test.ts
git commit -m "chore: initialize Astro, Tailwind v4, Oxc, Vitest and Playwright toolchain"
```

---

### Task 2: Site Configuration, WCAG 2.2 AA Design Tokens, Self-Hosted Fonts & Vectorized Brand Logo

**Files:**
- Create: `src/config/site.ts`
- Modify: `src/styles/global.css`
- Create: `src/components/brand/IluroLogo.astro`
- Create: `src/components/brand/MethodDiagram.astro`
- Create: `public/favicon.svg`
- Test: `tests/unit/design-tokens.test.ts`

**Interfaces:**
- Produces in `src/config/site.ts`:
  - `export const SITE_CONFIG = { brandName: 'Iluro Energía', canonicalOrigin: 'https://www.iluroenergia.com', contact: { email: 'info@iluroenergia.com', whatsappE164: '+34665291075', whatsappDigits: '34665291075', whatsappDisplay: '+34 665 29 10 75', landline: '93 742 40 91', landlineHref: '+34937424091', hours: '08:00–14:00', address: { street: "Carrer d'Esteve Albert, 5", postalCode: '08304', city: 'Mataró', region: 'Barcelona', countryCode: 'ES' } }, legal: { entityName: 'Iluro Energía S.L.', nifPending: true, nifValue: '[NIF/CIF PENDIENTE DE CONFIRMACIÓN]', registryPending: true, registryValue: '[DATOS REGISTRO MERCANTIL PENDIENTES]' }, features: { testimonialsEnabled: false } } as const`
- Produces in `src/styles/global.css`:
  - `@theme` tokens `--color-bg`, `--color-surface`, `--color-surface-subtle`, `--color-border`, `--color-border-strong`, `--color-ink`, `--color-charcoal`, `--color-ink-muted`, `--color-brand`, `--color-brand-soft`, `--color-brand-ink`, `--color-eco`, `--font-sans`, `--font-display`, dual focus ring styles, `scroll-padding-top: 5.5rem`, and `@media (prefers-reduced-motion: reduce)` reset.
- Produces in `src/components/brand/IluroLogo.astro`:
  - Props `{ size?: 'sm' | 'md' | 'lg'; showWordmark?: boolean; decorative?: boolean; class?: string }`.

- [ ] **Step 1: Write the failing test verifying palette WCAG 2.2 contrast ratios and `SITE_CONFIG` confirmed contact fields**

Create `tests/unit/design-tokens.test.ts` implementing WCAG 2.x relative luminance contrast calculation and asserting:
- `#1C1D1B` on `#FAFAF7` >= 4.5, `#303030` on `#FAFAF7` >= 4.5, `#52524E` on `#FAFAF7` >= 4.5, `#1C1D1B` on `#FDC727` >= 4.5, `#FDC727` on `#303030` >= 3.0, `#7D5200` on `#FAFAF7` >= 4.5, `#7D5200` on `#FFF8E1` >= 4.5, `#14532D` on `#FAFAF7` >= 4.5
- `SITE_CONFIG.contact.email === 'info@iluroenergia.com'`, `SITE_CONFIG.contact.whatsappDisplay === '+34 665 29 10 75'`, `SITE_CONFIG.contact.hours === '08:00–14:00'`, `SITE_CONFIG.features.testimonialsEnabled === false`.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/unit/design-tokens.test.ts`
Expected: FAIL because `src/config/site.ts` does not exist.

- [ ] **Step 3: Implement `src/config/site.ts`, full `src/styles/global.css`, `IluroLogo.astro`, `MethodDiagram.astro` and `public/favicon.svg`**

- Import `@fontsource-variable/inter` and `@fontsource-variable/plus-jakarta-sans` in `src/styles/global.css` (before or alongside `@import "tailwindcss";`) and define `@theme` font stacks + exact hex palette from spec Section 8.2.
- Vectorize the puzzle lightbulb mark accurately (6 interlocking amber puzzle segments using `#FDC727` and subtle `#F0C65A` bottom-left piece with clean background seams, `#303030` threaded screw base and soft drop shadow ellipse) into `IluroLogo.astro` and `public/favicon.svg`. Ensure `decorative` toggles `aria-hidden="true"` vs `<title>Iluro Energía</title>`, and SVG CSS micro-motion honors `@media (prefers-reduced-motion: reduce)`.
- Create `MethodDiagram.astro` (4-step start-to-finish process illustration SVG + accessible screen-reader/HTML text structure).

- [ ] **Step 4: Run tests, lint, and format checks**

Run: `pnpm test tests/unit/design-tokens.test.ts; pnpm lint; pnpm format:check`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/config/site.ts src/styles/global.css src/components/brand/IluroLogo.astro src/components/brand/MethodDiagram.astro public/favicon.svg tests/unit/design-tokens.test.ts
git commit -m "feat: add site config, WCAG 2.2 AA tokens, fonts and vectorized SVG logo"
```

---

### Task 3: Bilingual Routing Map, Device Language Detection & Strictly Typed Dictionaries

**Files:**
- Create: `src/i18n/routes.ts`
- Create: `src/i18n/detect-language.ts`
- Create: `src/i18n/locales/types.ts`
- Create: `src/i18n/locales/es.ts`
- Create: `src/i18n/locales/ca.ts`
- Test: `tests/unit/i18n.test.ts`

**Interfaces:**
- Produces in `src/i18n/routes.ts`:
  - `export type Locale = 'es' | 'ca'`
  - `export type PageKey = 'home' | 'analysis' | 'capacitors' | 'solar' | 'about' | 'partners' | 'wiki' | 'contact' | 'legal' | 'privacy' | 'cookies' | 'accessibility'`
  - `export const ROUTE_MAP: Record<PageKey, Record<Locale, string>>` (canonical paths without `basePath`, always leading & trailing `/`)
  - `export function withBase(path: string, basePath?: string): string`
  - `export function getLocalizedPath(key: PageKey, lang: Locale, basePath?: string): string`
  - `export function getAlternatePath(pathname: string, targetLang: Locale, basePath?: string, wikiAlternates?: Record<string, Record<Locale, string>>): string` (resolves exact localized route pairs from `ROUTE_MAP`, maps `/es/wiki/[slug]/` <-> `/ca/wiki/[slug]/` via `wikiAlternates`, and falls back safely to target locale home)
  - `export function getHreflangUrls(key: PageKey, siteUrl: string, basePath?: string): { es: string; ca: string; xDefault: string }`
- Produces in `src/i18n/detect-language.ts`:
  - `export const LANG_STORAGE_KEY = 'iluro_lang'`
  - `export function detectDeviceLocale(languages: readonly string[] | undefined, fallback?: Locale): Locale`
  - `export function resolvePreferredLocale(opts: { storedLang?: string | null; navigatorLanguages?: readonly string[] }): Locale`
  - `export function buildInlineRedirectScript(basePath: string): string` (pure generator emitting the `<head>` synchronous redirect snippet using `LANG_STORAGE_KEY` and `withBase()` inside `try/catch` around `localStorage`)
- Produces in `src/i18n/locales/types.ts` & `es.ts` / `ca.ts`:
  - `export interface SiteDictionary` (all nav, footer, hero, 3 pillars, 4-step method, why Iluro, FAQ, partners, contact router labels, legal page metadata, accessibility labels, 404 copy, and simulation badge copy)
  - `export function getDictionary(lang: Locale): SiteDictionary`

- [ ] **Step 1: Write failing tests covering `withBase`, `ROUTE_MAP`, `detectDeviceLocale`, `buildInlineRedirectScript`, and dictionary parity**

Create `tests/unit/i18n.test.ts` asserting:
- `withBase('/es/contacto/', '/web_iluroenergia/') === '/web_iluroenergia/es/contacto/'`, `withBase('/es/contacto/', '/') === '/es/contacto/'`, `withBase('/', '/web_iluroenergia/') === '/web_iluroenergia/'`.
- Every `PageKey` in `ROUTE_MAP` has distinct `es` and `ca` paths starting with `/es/` and `/ca/` and ending with `/`.
- `getAlternatePath('/web_iluroenergia/es/servicios/baterias-condensadores/', 'ca', '/web_iluroenergia/') === '/web_iluroenergia/ca/serveis/bateries-condensadors/'`.
- `resolvePreferredLocale`:
  - `navigatorLanguages: ['ca-ES', 'es-ES']` -> `'ca'`
  - `navigatorLanguages: ['ca-AD']` -> `'ca'`
  - `navigatorLanguages: ['es-ES']` -> `'es'`
  - `navigatorLanguages: ['en-US']` -> `'es'`
  - `navigatorLanguages: []` -> `'es'`
  - `storedLang: 'es'` with `navigatorLanguages: ['ca-ES']` -> `'es'`
  - `storedLang: 'ca'` with `navigatorLanguages: ['es-ES']` -> `'ca'`
  - invalid `storedLang: 'fr'` falls back to device detection (`'ca'` if `ca*`, else `'es'`).
- `buildInlineRedirectScript('/web_iluroenergia/')` contains `try` / `catch` for `localStorage` and targets `/web_iluroenergia/ca/` and `/web_iluroenergia/es/`.
- Deep key-parity helper verifies `Object.keys` equality across every nested object of `es` and `ca` dictionaries and rejects empty placeholder strings.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/unit/i18n.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `routes.ts`, `detect-language.ts`, `types.ts`, `es.ts`, and `ca.ts`**

Write clean, natural, idiomatic Spanish (`es-ES`) and Catalan (`ca` — preserving `l·l`, `ç`, proper diacritics and authentic energy terminology) across all UI copy. Keep `SiteDictionary` strongly typed so `ca.ts` enforces compile-time parity with `es.ts`.

- [ ] **Step 4: Run tests, typecheck and lint**

Run: `pnpm test tests/unit/i18n.test.ts; pnpm check; pnpm lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/i18n/ tests/unit/i18n.test.ts
git commit -m "feat: add bilingual route registry, device language detector and es/ca dictionaries"
```

---

### Task 4: Contact Link Builders & `Schema.org` JSON-LD Generators

**Files:**
- Create: `src/lib/contact-links.ts`
- Create: `src/lib/schema.ts`
- Test: `tests/unit/contact-and-schema.test.ts`

**Interfaces:**
- Consumes: `SITE_CONFIG` from `@/config/site`, `Locale` from `@/i18n/routes`.
- Produces in `src/lib/contact-links.ts`:
  - `export type ContactProfile = 'pyme' | 'particular' | 'colaborador'`
  - `export type ContactTopic = 'factura' | 'reactiva' | 'fotovoltaica' | 'colaboracion' | 'general'`
  - `export interface ContactIntent { lang: Locale; profile: ContactProfile; topic: ContactTopic }`
  - `export function buildWhatsAppHref(intent: ContactIntent): string`
  - `export function buildMailtoHref(intent: ContactIntent): string`
  - `export function buildTelHref(): string`
- Produces in `src/lib/schema.ts`:
  - `export function buildOrganizationSchema(lang: Locale, siteUrl: string, basePath?: string): Record<string, unknown>` (`Organization` + `ProfessionalService` with `areaServed: ES`, `availableLanguage: ['Spanish', 'Catalan']`, Mataró address, `+34 665 29 10 75` / `93 742 40 91`, `info@iluroenergia.com`, `openingHours`)
  - `export function buildServiceSchema(opts: { lang: Locale; name: string; description: string; url: string; audience: string; priceZeroOffer?: boolean }): Record<string, unknown>`
  - `export function buildFaqSchema(faqs: readonly { question: string; answer: string }[]): Record<string, unknown>`
  - `export function buildArticleSchema(opts: { lang: Locale; title: string; description: string; url: string; publishedAt: string; updatedAt: string }): Record<string, unknown>`
  - `export function buildBreadcrumbSchema(items: readonly { name: string; url: string }[]): Record<string, unknown>`

- [ ] **Step 1: Write failing tests for contact links (including special Catalan characters) and Schema.org outputs**

Create `tests/unit/contact-and-schema.test.ts`:
- Verify `buildWhatsAppHref({ lang: 'ca', profile: 'colaborador', topic: 'colaboracion' })` starts with `https://wa.me/34665291075?text=`, decodes cleanly back to natural Catalan mentioning `autònom` / `col·laboració`, and encodes `l·l`, accents and spaces safely without broken `&` parameters.
- Verify `buildMailtoHref({ lang: 'es', profile: 'pyme', topic: 'reactiva' })` targets `mailto:info@iluroenergia.com?subject=...&body=...` using `encodeURIComponent` (no raw `+` left for spaces!).
- Verify `buildOrganizationSchema('es', 'https://www.iluroenergia.com')` includes `areaServed`, `address`, `email: 'info@iluroenergia.com'`, and `availableLanguage`.
- Verify `buildFaqSchema` emits valid `@type: 'FAQPage'` `mainEntity` array, and `buildServiceSchema` includes `Offer` with `price: '0'`, `priceCurrency: 'EUR'` when `priceZeroOffer: true`.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/unit/contact-and-schema.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/contact-links.ts` and `src/lib/schema.ts`**

Write clean, zero-side-effect pure functions with localized templates for every `Locale × ContactProfile × ContactTopic` combination.

- [ ] **Step 4: Run tests and lint**

Run: `pnpm test tests/unit/contact-and-schema.test.ts; pnpm lint; pnpm check`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/contact-links.ts src/lib/schema.ts tests/unit/contact-and-schema.test.ts
git commit -m "feat: add typed WhatsApp/mailto link builders and Schema.org JSON-LD generators"
```

---

### Task 5: Astro Content Collection Schema, Wiki Utilities, `robots.txt.ts` & `llms.txt` / `llms-full.txt` Endpoints

**Files:**
- Create: `src/content.config.ts`
- Create: `src/lib/wiki.ts`
- Create: `src/lib/llms.ts`
- Create: `src/pages/robots.txt.ts`
- Create: `src/pages/llms.txt.ts`
- Create: `src/pages/llms-full.txt.ts`
- Test: `tests/unit/llms-and-robots.test.ts`

**Interfaces:**
- Consumes: `SITE_CONFIG`, `resolveBuildEnv`, `ROUTE_MAP`, `withBase`.
- Produces in `src/content.config.ts`:
  - `wiki` collection using Astro 5 `glob({ base: './src/content/wiki', pattern: '**/*.md' })` and Zod schema `{ translationKey: z.string(), lang: z.enum(['es', 'ca']), slug: z.string(), title: z.string(), description: z.string(), category: z.enum(['facturas', 'reactiva', 'solar', 'mercado']), audience: z.enum(['todos', 'pymes', 'particulares']), readingTimeMinutes: z.number().int().positive(), publishedAt: z.string(), updatedAt: z.string(), keyTakeaways: z.array(z.string()).min(2), faqs: z.array(z.object({ question: z.string(), answer: z.string() })).min(1) }`.
- Produces in `src/lib/wiki.ts`:
  - `export interface WikiParityReport { missingInCa: string[]; missingInEs: string[]; duplicateSlugs: string[] }`
  - `export function checkWikiParity(entries: readonly { lang: 'es' | 'ca'; translationKey: string; slug: string }[]): WikiParityReport`
  - `export function getWikiArticlePath(lang: Locale, slug: string, basePath?: string): string`
- Produces in `src/lib/llms.ts`:
  - `export interface LlmsWikiEntry { lang: Locale; slug: string; title: string; description: string; keyTakeaways: readonly string[]; bodyPlainText?: string }`
  - `export function renderLlmsTxt(opts: { siteUrl: string; basePath: string; articles: readonly LlmsWikiEntry[] }): string`
  - `export function renderLlmsFullTxt(opts: { siteUrl: string; basePath: string; articles: readonly LlmsWikiEntry[] }): string`
  - `export function renderRobotsTxt(opts: { siteUrl: string; basePath: string; isProductionDomain: boolean }): string`

- [ ] **Step 1: Write failing tests for `renderRobotsTxt`, `renderLlmsTxt`, `renderLlmsFullTxt`, and `checkWikiParity`**

Create `tests/unit/llms-and-robots.test.ts`:
- `renderRobotsTxt` in production emits `Allow: /` and `Sitemap: https://www.iluroenergia.com/sitemap-index.xml`; in staging (`isProductionDomain: false`) emits `Disallow: /` so staging URLs are never indexed.
- `renderLlmsTxt` generates valid Markdown (`# Iluro Energía`, `> ...`, `## Servicios`, `## Colaboradores`, `## Wiki`, `## Contacto`), reflects in-house Luz/Gas vs technical partner capacitor/PV delivery model, lists both `/es/...` and `/ca/...` URLs using `siteUrl + withBase(..., basePath)` without double slashes.
- `checkWikiParity` detects missing `ca` counterpart, missing `es` counterpart, and duplicate slug within a language.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/unit/llms-and-robots.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/content.config.ts`, `src/lib/wiki.ts`, `src/lib/llms.ts`, and static endpoints `robots.txt.ts`, `llms.txt.ts`, `llms-full.txt.ts`**

Ensure `astro.config.mjs` excludes no legitimate endpoint from static generation and `robots.txt.ts` returns `text/plain; charset=utf-8` (`llms*.ts` return `text/markdown; charset=utf-8` or `text/plain; charset=utf-8`).

- [ ] **Step 4: Run tests, typecheck and lint**

Run: `pnpm test tests/unit/llms-and-robots.test.ts; pnpm check; pnpm lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/content.config.ts src/lib/wiki.ts src/lib/llms.ts src/pages/robots.txt.ts src/pages/llms.txt.ts src/pages/llms-full.txt.ts tests/unit/llms-and-robots.test.ts
git commit -m "feat: add Wiki collection schema, parity validator and llms.txt/robots endpoints"
```

---

### Task 6: `shadcn/ui` Primitives & Accessible React Islands (`MobileNavSheet`, `LanguageSwitcher`, `FaqAccordion`, `ContactRouter`, `WikiFilter`)

**Files:**
- Create: `components.json`
- Create: `src/lib/utils.ts`
- Create: `src/components/ui/{button,card,badge,accordion,tabs,sheet}.tsx`
- Create: `src/components/islands/MobileNavSheet.tsx`
- Create: `src/components/islands/LanguageSwitcher.tsx`
- Create: `src/components/islands/FaqAccordion.tsx`
- Create: `src/components/islands/ContactRouter.tsx`
- Create: `src/components/islands/WikiFilter.tsx`
- Test: `tests/unit/islands.test.tsx`

**Interfaces:**
- Consumes: `buildWhatsAppHref`, `buildMailtoHref`, `buildTelHref`, `LANG_STORAGE_KEY`, `SITE_CONFIG`, `Locale`.
- Produces:
  - `MobileNavSheet`: props `{ lang: Locale; navLinks: readonly { label: string; href: string; current?: boolean }[]; alternateHref: string; alternateLabel: string; alternateLang: Locale; ctaLabel: string; ctaHref: string; menuButtonLabel: string; closeLabel: string }`
  - `LanguageSwitcher`: props `{ currentLang: Locale; alternateLang: Locale; alternateHref: string; labelEs: string; labelCa: string }` (writes `LANG_STORAGE_KEY` on click before navigating; uses `lang` attribute on target label per WCAG 3.1.2)
  - `FaqAccordion`: props `{ items: readonly { id: string; question: string; answer: string }[] }`
  - `ContactRouter`: props `{ lang: Locale; defaultProfile?: ContactProfile; defaultTopic?: ContactTopic; copy: ContactRouterCopy }` (progressive enhancement: real `<a>` links pre-rendered with default hrefs immediately; selecting profile/topic updates `wa.me` & `mailto:` hrefs; "Copiar correo" updates `aria-live="polite"` status message)
  - `WikiFilter`: props `{ articles: readonly WikiIndexItem[]; labels: WikiFilterCopy }` (filters live cards by category and audience with `aria-live="polite"` result count announcement)

- [ ] **Step 1: Initialize `shadcn/ui` primitives cleanly via `pnpm dlx shadcn@latest`** (or create strict Radix/shadcn components wired to our WCAG 2.2 AA tokens)

Ensure every interactive primitive keeps `min-h-11 min-w-11` (`>= 44px` on touch / `>= 24px` everywhere per WCAG 2.5.8) and high-contrast `focus-visible` ring.

- [ ] **Step 2: Write failing React Testing Library tests for `ContactRouter`, `LanguageSwitcher`, `FaqAccordion`, `WikiFilter`, and `MobileNavSheet`**

Create `tests/unit/islands.test.tsx` verifying:
- `ContactRouter` renders valid `wa.me`, `mailto:`, and `tel:` `<a>` links on initial render before any click; clicking `Particular` + `Fotovoltaica` updates `href`s with localized Spanish/Catalan encoded messages; clicking "Copiar correo" invokes `navigator.clipboard.writeText('info@iluroenergia.com')` and renders status text inside an `aria-live="polite"` region.
- `LanguageSwitcher` renders `lang="ca"` on Catalan option when active locale is `'es'`, stores `'ca'` in `localStorage` on click.
- `FaqAccordion` expands/collapses items via keyboard (`Enter`/`Space`) updating `aria-expanded`.
- `WikiFilter` filters cards by category/audience and announces updated item count in `aria-live="polite"`.
- `MobileNavSheet` opens via button, sets focus inside dialog, and closes on `Escape`.

- [ ] **Step 3: Run test to verify it fails**

Run: `pnpm test tests/unit/islands.test.tsx`
Expected: FAIL.

- [ ] **Step 4: Implement all 5 React islands**

Use `useId()` for ARIA associations, semantic buttons/links, and `motion-reduce:transition-none` on animated state transitions.

- [ ] **Step 5: Run tests, typecheck and lint**

Run: `pnpm test tests/unit/islands.test.tsx; pnpm lint; pnpm check`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add components.json src/lib/utils.ts src/components/ui/ src/components/islands/ tests/unit/islands.test.tsx
git commit -m "feat: add shadcn/ui primitives and accessible React islands"
```

---

### Task 7: Layout Shell, SEO/JSON-LD Head, Header, Footer, Root Detector (`index.astro`) & Bilingual `404.astro`

**Files:**
- Create: `src/components/layout/SkipLink.astro`
- Create: `src/components/layout/SEOHead.astro`
- Create: `src/components/layout/Header.astro`
- Create: `src/components/layout/Footer.astro`
- Create: `src/layouts/BaseLayout.astro`
- Modify: `src/pages/index.astro`
- Create: `src/pages/404.astro`

**Interfaces:**
- Consumes: `IluroLogo.astro`, `MobileNavSheet.tsx`, `LanguageSwitcher.tsx`, `getDictionary`, `getLocalizedPath`, `getAlternatePath`, `getHreflangUrls`, `buildInlineRedirectScript`, `resolveBuildEnv`, `withBase`.
- Produces:
  - `BaseLayout.astro`: props `{ lang: Locale; pageKey?: PageKey; title: string; description: string; canonicalPath: string; alternatePaths?: { es: string; ca: string }; schemas?: readonly Record<string, unknown>[]; noindex?: boolean; headScript?: string }`

- [ ] **Step 1: Build `SkipLink.astro`, `SEOHead.astro`, `Header.astro`, `Footer.astro`, and `BaseLayout.astro`**

- `SkipLink.astro`: sr-only until `:focus`, styled with high-contrast charcoal/brand colors jumping to `#main-content`.
- `SEOHead.astro`: emits `<title>`, meta `description`, `robots` (`noindex, nofollow` when staging or `noindex: true`), `canonical`, `hreflang` (`es-ES`, `ca`, `x-default`), Open Graph tags, `favicon.svg`, and serialized JSON-LD `<script type="application/ld+json">` tags.
- `BaseLayout.astro`: mounts `<ClientRouter />`, `SkipLink`, `Header`, `<main id="main-content" tabindex="-1">`, `Footer` (linking all 4 legal/compliance pages + direct contact block consistent across all pages per WCAG 3.2.6).
- `Header.astro`: sticky header with generous height (`scroll-padding-top` matching header height in `global.css` for WCAG 2.4.11), `IluroLogo`, single-level nav links (`Inicio`, `Servicios`, `Nosotros`, `Wiki`, `Colaboradores`, `Contacto`), desktop `LanguageSwitcher` (`client:load`), and mobile `MobileNavSheet` (`client:load`).

- [ ] **Step 2: Implement full SEO/AI-crawlable `src/pages/index.astro` and bilingual `src/pages/404.astro`**

- `index.astro`: passes `headScript={buildInlineRedirectScript(basePath)}` (runs synchronously before paint ONLY on `/`), sets `canonical` to `https://www.iluroenergia.com/es/`, and renders full semantic Spanish homepage intro + 3 services summary + direct links to `/es/` and `/ca/` so JS-disabled crawlers and AI fetchers read full business value immediately.
- `404.astro`: bilingual friendly recovery page (*"Página no encontrada / Web renovada"* + *"Pàgina no trobada / Web renovada"*) with zero broken asset paths under `BASE_PATH` and primary navigation buttons to `/es/`, `/ca/`, Wiki, and Contacto.

- [ ] **Step 3: Build & verify static output**

Run: `pnpm check; pnpm lint; pnpm build`
Verify `dist/index.html`, `dist/404.html`, and staging `BASE_PATH=/web_iluroenergia/ pnpm build` emit valid base-prefixed paths.

- [ ] **Step 4: Commit**

```bash
git add src/components/layout/ src/layouts/BaseLayout.astro src/pages/index.astro src/pages/404.astro
git commit -m "feat: add accessible BaseLayout, SEOHead, Header, Footer, root auto-detector and 404"
```

---

### Task 8: Reusable Content Sections + Home & Nosotros Pages (`/es/`, `/ca/`, `/es/nosotros/`, `/ca/nosaltres/`)

**Files:**
- Create: `src/components/sections/HeroSection.astro`
- Create: `src/components/sections/AudienceSplit.astro`
- Create: `src/components/sections/ServicePillars.astro`
- Create: `src/components/sections/MethodSteps.astro`
- Create: `src/components/sections/WhyIluroSection.astro`
- Create: `src/components/sections/DirectContactBanner.astro`
- Create: `src/pages/es/index.astro`
- Create: `src/pages/ca/index.astro`
- Create: `src/pages/es/nosotros.astro`
- Create: `src/pages/ca/nosaltres.astro`

**Interfaces:**
- Consumes: `BaseLayout.astro`, `MethodDiagram.astro`, `FaqAccordion.tsx`, `ContactRouter.tsx`, `buildOrganizationSchema`, `buildFaqSchema`, `buildBreadcrumbSchema`, `getDictionary`, `getLocalizedPath`.

- [ ] **Step 1: Build reusable marketing & clarity sections (`HeroSection`, `AudienceSplit`, `ServicePillars`, `MethodSteps`, `WhyIluroSection`, `DirectContactBanner`)**

- Ensure crisp hierarchy: 1 `<h1>` per page, semantic `<section>`/`<ul>` landmarks, clear distinction between **PYMES** and **Particulares**, honest framing (*"estudio gratuito y sin compromiso"* + *"te decimos con claridad si la fotovoltaica te compensa o no"*), and explicit differentiation of in-house Luz/Gas vs technical collaborators for Capacitor Banks & PV.

- [ ] **Step 2: Create `/es/`, `/ca/`, `/es/nosotros/`, and `/ca/nosaltres/` pages**

- Home pages include: Hero, AudienceSplit, ServicePillars (3 core services), MethodSteps (4-step "de principio a fin"), WhyIluro (trato cercano + agilidad de respuesta), Wiki highlights (latest 3 articles queried from `getCollection('wiki')` cleanly or fallback list until Task 10 adds articles), home FAQs (`FaqAccordion` + `FAQPage` JSON-LD), Collaborators teaser, and `DirectContactBanner`.
- Nosotros pages cover Mataró roots, Spain-wide coverage, independent multi-retailer model, collaborator network for technical installations, and end-to-end commitment.

- [ ] **Step 3: Verify build, typecheck and linting**

Run: `pnpm check; pnpm lint; pnpm build`
Expected: PASS with `dist/es/index.html`, `dist/ca/index.html`, `dist/es/nosotros/index.html`, `dist/ca/nosaltres/index.html` generated.

- [ ] **Step 4: Commit**

```bash
git add src/components/sections/ src/pages/es/index.astro src/pages/ca/index.astro src/pages/es/nosotros.astro src/pages/ca/nosaltres.astro
git commit -m "feat: add Home and Nosotros bilingual pages and reusable sections"
```

---

### Task 9: The 3 Core Service Pages, Colaboradores & Contacto (`/es/...` & `/ca/...`)

**Files:**
- Create: `src/components/sections/SimulationCard.astro`
- Create: `src/components/sections/ServiceDetailTemplate.astro`
- Create: `src/pages/es/servicios/analisis-facturas.astro`
- Create: `src/pages/ca/serveis/analisi-factures.astro`
- Create: `src/pages/es/servicios/baterias-condensadores.astro`
- Create: `src/pages/ca/serveis/bateries-condensadors.astro`
- Create: `src/pages/es/servicios/fotovoltaica.astro`
- Create: `src/pages/ca/serveis/fotovoltaica.astro`
- Create: `src/pages/es/colaboradores.astro`
- Create: `src/pages/ca/col-laboradors.astro`
- Create: `src/pages/es/contacto.astro`
- Create: `src/pages/ca/contacte.astro`

**Interfaces:**
- Consumes: `BaseLayout.astro`, `ContactRouter.tsx`, `FaqAccordion.tsx`, `buildServiceSchema`, `buildFaqSchema`, `buildBreadcrumbSchema`, `SITE_CONFIG`.
- Produces:
  - `SimulationCard.astro`: explicitly renders visible badge `"Ejemplo orientativo / Simulación tipo"` (ES) or `"Exemple orientatiu / Simulació tipus"` (CA) so illustrative numbers are never mistaken for historical client testimonials.

- [ ] **Step 1: Build `SimulationCard.astro` and `ServiceDetailTemplate.astro`**

Enforce clear structured sections per service: Target audience (`PYMES` / `Particulares`), What we check / How it works (explicitly stating in-house vs technical partners), What you need to send in 30 seconds, `SimulationCard` illustrative breakdown, service-specific FAQs (`FAQPage` JSON-LD), and contextual `ContactRouter` pre-selected to that service's topic.

- [ ] **Step 2: Author the 3 bilingual service pages + `Colaboradores` + `Contacto`**

- `analisis-facturas` / `analisi-factures`: PYMES + Particulares, Spain-wide, 100% in-house independent multi-retailer review of electricity & gas bills, free & no-obligation.
- `baterias-condensadores` / `bateries-condensadors`: primarily PYMES/businesses, reactive power penalty reduction, free initial study, sizing & installation with specialized technical collaborators + Iluro Energía accompaniment.
- `fotovoltaica` / `fotovoltaica`: PYMES + Particulares, Spain-wide, free honest profitability/feasibility study (*"valoramos con claridad si te sale rentable o no"*), technical sizing & installation via specialized collaborators + end-to-end accompaniment.
- `colaboradores` / `col-laboradors`: independent sales agents, **only requirement: registered `autónomo`**, commissions across all 4 scopes (**luz, gas, baterías de condensadores y fotovoltaica**), fast technical backing from Iluro Energía, `ContactRouter` defaulted to `profile: 'colaborador', topic: 'colaboracion'`.
- `contacto` / `contacte`: guided direct contact (`ContactRouter` with `client:load`), `08:00–14:00` customer service hours, `+34 665 29 10 75` WhatsApp, `info@iluroenergia.com`, `93 742 40 91`, Mataró address, "Qué mandarnos en 30 segundos" checklist, and micro-privacy notice linking to `/es/privacidad/` (`/ca/privacitat/`).

- [ ] **Step 3: Run typecheck, lint, format check, and build**

Run: `pnpm format:check; pnpm lint; pnpm check; pnpm build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/components/sections/SimulationCard.astro src/components/sections/ServiceDetailTemplate.astro src/pages/es/servicios/ src/pages/ca/serveis/ src/pages/es/colaboradores.astro src/pages/ca/col-laboradors.astro src/pages/es/contacto.astro src/pages/ca/contacte.astro
git commit -m "feat: add service detail pages, Colaboradores and direct Contacto pages in es/ca"
```

---

### Task 10: Energy Wiki Pages & 6 Foundational Bilingual Guides (`12` Markdown Files)

**Files:**
- Create: `src/layouts/WikiArticleLayout.astro`
- Create: `src/pages/es/wiki/index.astro`
- Create: `src/pages/ca/wiki/index.astro`
- Create: `src/pages/es/wiki/[slug].astro`
- Create: `src/pages/ca/wiki/[slug].astro`
- Create: `src/content/wiki/es/{entender-factura-luz,energia-reactiva-baterias-condensadores,mercado-libre-vs-pvpc,codigo-cups-datos-estudio,rentabilidad-placas-solares,entender-factura-gas}.md`
- Create: `src/content/wiki/ca/{entendre-factura-llum,energia-reactiva-bateries-condensadors,mercat-lliure-vs-pvpc,codi-cups-dades-estudi,rendibilitat-plaques-solars,entendre-factura-gas}.md`
- Test: `tests/unit/wiki-content.test.ts`

**Interfaces:**
- Consumes: `BaseLayout.astro`, `WikiFilter.tsx`, `FaqAccordion.tsx`, `DirectContactBanner.astro`, `checkWikiParity`, `buildArticleSchema`, `buildFaqSchema`, `buildBreadcrumbSchema`.

- [ ] **Step 1: Write failing parity and frontmatter validation test reading actual `src/content/wiki/{es,ca}/*.md` files**

Create `tests/unit/wiki-content.test.ts` verifying:
- Exactly 6 `es` files and 6 `ca` files exist.
- `checkWikiParity` passes with `missingInCa: []`, `missingInEs: []`, `duplicateSlugs: []`.
- Every article defines non-empty `title`, `description`, at least 2 `keyTakeaways`, at least 1 `faq`, valid `category` and `audience`, and zero broken internal relative links.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/unit/wiki-content.test.ts`
Expected: FAIL.

- [ ] **Step 3: Author `WikiArticleLayout.astro`, Wiki index/slug dynamic routes (`es` and `ca`), and all 6 bilingual guides**

- Each article starts with a high-contrast *"En resumen"* / *"En resum"* takeaway box (optimized for readers and AI summarization), explains technical terms (`CUPS`, `kW`, `kVAr`, `PVPC`, `potencia`, `término fijo/variable`) on first mention in plain language, includes a semantic comparison table or diagram where helpful, closes with `FaqAccordion` + `DirectContactBanner` (*"¿Prefieres que lo revisemos gratis por ti?"*), and emits `Article` + `FAQPage` + `BreadcrumbList` JSON-LD.
- In `[slug].astro`, generate static paths strictly from `entry.data.slug` filtered by `entry.data.lang`, and compute exact `alternatePaths` by matching `translationKey` in the opposite language via `getAlternatePath(..., wikiAlternates)` so switching language on any Wiki article jumps directly to its exact translated article!

- [ ] **Step 4: Run parity tests, `llms.txt` build verification, check, lint, and build**

Run: `pnpm test tests/unit/wiki-content.test.ts; pnpm test; pnpm lint; pnpm check; pnpm build`
Verify `dist/llms.txt` and `dist/llms-full.txt` include all 6 ES + 6 CA articles cleanly.

- [ ] **Step 5: Commit**

```bash
git add src/layouts/WikiArticleLayout.astro src/pages/es/wiki/ src/pages/ca/wiki/ src/content/wiki/ tests/unit/wiki-content.test.ts
git commit -m "feat: add bilingual Energy Wiki pages and 6 foundational educational guides"
```

---

### Task 11: Spanish Legal & Accessibility Pages (`/es/...` & `/ca/...`)

**Files:**
- Create: `src/pages/es/aviso-legal.astro`
- Create: `src/pages/ca/avis-legal.astro`
- Create: `src/pages/es/privacidad.astro`
- Create: `src/pages/ca/privacitat.astro`
- Create: `src/pages/es/cookies.astro`
- Create: `src/pages/ca/galetes.astro`
- Create: `src/pages/es/accesibilidad.astro`
- Create: `src/pages/ca/accessibilitat.astro`

**Interfaces:**
- Consumes: `BaseLayout.astro`, `SITE_CONFIG`, `buildBreadcrumbSchema`, `getDictionary`.

- [ ] **Step 1: Author all 4 bilingual compliance pages with clear semantic structure**

- **Aviso Legal (Art. 10 LSSI-CE):** draws entity details from `SITE_CONFIG`, cleanly displaying confirmed contact/address data alongside visible pre-launch markers for `NIF/CIF` and `Registro Mercantil` until filled in `site.ts`; states intellectual property and Wiki/simulation informational disclaimer.
- **Privacidad (RGPD/LOPDGDD):** covers direct email, WhatsApp (noting platform channel choice), and phone inquiries, sensitive bill data (`CUPS`, address, bank/contract details), sharing with specialized technical collaborators for capacitor bank / PV studies, retention, ARSOPL rights, and AEPD complaint right.
- **Cookies / Almacenamiento local (Art. 22.2 LSSI-CE / AEPD):** explicitly declares zero tracking/analytics/advertising cookies and explains the single exempted technical storage key (`iluro_lang` in `localStorage`) when a user switches language manually.
- **Accesibilidad:** declares WCAG 2.2 Level AA target conformance, accessibility practices implemented, and direct feedback channels (`info@iluroenergia.com`, `93 742 40 91`, `+34 665 29 10 75`).

- [ ] **Step 2: Run full check, format check, lint, and build**

Run: `pnpm format:check; pnpm lint; pnpm check; pnpm build`
Expected: PASS, and verify `dist/sitemap-0.xml` lists all 12 ES and 12 CA static routes + 12 Wiki article URLs (18 ES + 18 CA) with symmetric `xhtml:link` alternates.

- [ ] **Step 3: Commit**

```bash
git add src/pages/es/aviso-legal.astro src/pages/ca/avis-legal.astro src/pages/es/privacidad.astro src/pages/ca/privacitat.astro src/pages/es/cookies.astro src/pages/ca/galetes.astro src/pages/es/accesibilidad.astro src/pages/ca/accessibilitat.astro
git commit -m "feat: add Spanish legal, privacy, local-storage and accessibility statement pages"
```

---

### Task 12: Playwright + `@axe-core/playwright` WCAG 2.2 AA Verification Suite & GitHub Actions Pages CI/CD

**Files:**
- Create: `tests/e2e/a11y-wcag22.spec.ts`
- Create: `tests/e2e/bilingual-and-navigation.spec.ts`
- Create: `.github/workflows/deploy.yml`
- Create: `README.md` (concise project documentation: `pnpm` commands, staging vs prod build vars, `site.ts` pre-launch checklist, and GitHub Pages DNS cutover runbook from spec Section 12)

**Interfaces:**
- Verifies compiled `dist/` via `astro preview`.

- [ ] **Step 1: Write Playwright WCAG 2.2 AA & E2E behavioral test suites**

- `tests/e2e/a11y-wcag22.spec.ts`:
  - Scans every representative route (`/es/`, `/ca/`, `/es/servicios/analisis-facturas/`, `/ca/serveis/bateries-condensadors/`, `/es/servicios/fotovoltaica/`, `/es/colaboradores/`, `/es/wiki/`, `/es/wiki/entender-factura-luz/`, `/es/contacto/`, `/es/aviso-legal/`, `/404.html`) using `new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()` and asserts `results.violations.length === 0`.
  - Checks mobile viewport `320x568` (`document.documentElement.scrollWidth <= 320`) across key pages (WCAG 1.4.10 Reflow).
  - Checks keyboard `Tab` flow from skip link through header, interactive `ContactRouter` controls, `FaqAccordion`, and sticky-header non-obscured bounding-box visibility (`2.4.11`).
  - Checks touch target boxes (`>= 24x24px` desktop, `>= 44x44px` mobile primary controls per `2.5.8`) and `prefers-reduced-motion: reduce`.
- `tests/e2e/bilingual-and-navigation.spec.ts`:
  - Emulates `locale: 'ca-ES'` on `/` -> lands on `/ca/`; emulates `locale: 'es-ES'` -> `/es/`; emulates `locale: 'en-US'` -> `/es/`.
  - Clicks `LanguageSwitcher` on `/ca/serveis/bateries-condensadors/` -> lands on `/es/servicios/baterias-condensadores/`, reloads `/`, verifies `localStorage` override preserves `/es/`.
  - Verifies `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/sitemap-index.xml`, `/404.html`, and `ContactRouter` `wa.me`/`mailto:` href updates.

- [ ] **Step 2: Run full Playwright suite against production build**

Run: `pnpm build; pnpm test:e2e`
Expected: PASS with 0 axe violations across all tested pages and viewports. Fix any discovered layout, contrast, focus, or semantic issue immediately and re-run to green.

- [ ] **Step 3: Add `.github/workflows/deploy.yml` and `README.md`**

- `.github/workflows/deploy.yml`:
  - Triggers on `push` to `main`, `pull_request`, and `workflow_dispatch`.
  - Runs `pnpm/action-setup`, `actions/setup-node` (Node 22 + `cache: 'pnpm'`), `pnpm install --frozen-lockfile`, `pnpm format:check`, `pnpm lint`, `pnpm check`, `pnpm test`, `pnpm build` (using repository variables `SITE_URL` / `BASE_PATH` with staging-safe defaults if not yet switched to `https://www.iluroenergia.com`), Playwright Chromium install + `pnpm test:e2e`, `actions/upload-pages-artifact`, and `actions/deploy-pages` on `main`.

- [ ] **Step 4: Run complete final verification pass before completion**

Run: `pnpm format:check; pnpm lint; pnpm check; pnpm test; pnpm build; pnpm test:e2e`
Expected: Every command exits 0 cleanly.

- [ ] **Step 5: Commit**

```bash
git add tests/e2e/ .github/workflows/deploy.yml README.md
git commit -m "test,ci: add Playwright WCAG 2.2 AA suite and GitHub Pages workflow"
```
