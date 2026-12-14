# Especificación de Diseño y Arquitectura: Nueva Web de Iluro Energía

**Fecha:** 2026-12-14  
**Estado:** Aprobado por el cliente (pendiente de plan de implementación y datos mercantiles finales antes de salida a producción)  
**Dominio objetivo:** `https://www.iluroenergia.com` (con redirección desde `iluroenergia.com`)  
**Alojamiento:** GitHub Pages (100 % estático)  
**Gestor de paquetes:** `pnpm` (exclusivo)

---

## 1. Propósito y Contexto de Negocio

Actualmente Iluro Energía ([iluroenergia.com](https://www.iluroenergia.com/)) recibe el 100 % de sus clientes por el boca a boca y no capta clientes a través de la web. El objetivo del proyecto es construir la nueva web desde cero para:

1. **Visibilidad y descubrimiento (Google + IAs):** que personas, empresas y asistentes/motores de inteligencia artificial sepan que Iluro Energía existe, a qué se dedica, en qué ámbito opera (España) y cuándo recomendarla.
2. **Claridad inmediata de propuesta:** explicar sin jerga innecesaria los servicios principales para **PYMES** y **particulares** —gestión propia e independiente (*multicomercializadora*) en luz y gas, y estudios/instalación de baterías de condensadores y fotovoltaica junto a colaboradores técnicos especializados, todo ello con estudios iniciales gratuitos y sin compromiso—.
3. **Confianza y diferenciación real:** transmitir el **trato cercano**, la **agilidad en respuesta y gestión**, y la tranquilidad de un **acompañamiento continuo de principio a fin** (antes, durante y después de contratar o instalar).
4. **Captación directa sin fricción:** facilitar el envío de facturas o consultas por **WhatsApp, email y teléfono**, tal como ya operan hoy con sus clientes.
5. **Captación de colaboradores:** atraer **comerciales independientes** interesados en colaborar mediante comisiones por contratos aportados.

---

## 2. Objetivos, No-Objetivos y Anti-Objetivos

### Objetivos
- Cumplir como mínimo **WCAG 2.2 Nivel AA** en todas las páginas, islas interactivas, contrastes, tamaños de objetivo táctil, foco visible y reducción de movimiento.
- Sitio **100 % bilingüe** en **español de España (`es-ES`)** y **catalán (`ca`)**, con detección automática del idioma del dispositivo (fallback a español) sin perjudicar la indexación SEO/IA.
- Máxima indexabilidad por buscadores e IAs: HTML estático prerenderizado completo por ruta, HTML semántico, `Schema.org` (`JSON-LD`), `sitemap.xml` con `hreflang`, `robots.txt` y `llms.txt` / `llms-full.txt`.
- Wiki/Blog educativo en lenguaje sencillo sobre conceptos básicos de electricidad y gas que genere autoridad orgánica y enlace con la revisión gratuita de facturas.
- Código mantenible, estrictamente tipado (`TypeScript`), formateado/lintado con `Oxc` (`Oxfmt` + `Oxlint`) y verificado con `Vitest` + `Playwright` + `@axe-core/playwright` antes de desplegar en GitHub Pages.
- Arquitectura preparada para incorporar en el futuro una sección diaria del **precio del MWh en España (media, mínimo y máximo)** sin requerir servidor dedicado.

### No-Objetivos (fuera de alcance en v1)
- Formularios web con backend o subida de facturas PDF a través de servidores de terceros.
- Reserva de citas online tipo Calendly (pospuesta para una fase posterior).
- Herramientas interactivas o calculadoras complejas donde el usuario deba interpretar su propia factura (la gente acude a Iluro Energía precisamente porque no sabe interpretarla).
- Servicios secundarios de la web antigua (fontanería, climatización, ACS, cogeneración, iluminación LED genérica, etc.).
- Analítica web o rastreadores de ningún tipo en v1.
- Área privada de clientes o CMS externo de pago.

### Anti-Objetivos (lo que debemos evitar expresamente)
- **SPA cliente vacía (`<div id="root"></div>`):** impediría una lectura fiable por parte de crawlers de IA y penalizaría la carga inicial.
- **Testimonios, cifras de ahorro históricas o fotos de equipo inventadas / de stock genérico:** al no disponer actualmente de casos reales ni fotografías propias, se prohíbe simular reseñas o personas ficticias.
- **Patrones oscuros o banners de cookies innecesarios:** al no usar analítica ni cookies publicitarias/terceros, no se introducirán rastreadores que obliguen a banners invasivos.
- **Animaciones dependientes de scroll o que oculten contenido:** nunca comprometer legibilidad, rendimiento o accesibilidad por efectos visuales superfluos.

---

## 3. Restricciones Fijas

- **Alojamiento:** GitHub Pages exclusivamente estático; no hay runtime Node.js en producción ni backend propio.
- **Ámbito geográfico:** Exclusivamente España.
- **Idiomas:** Español (`es-ES`) y Catalán (`ca`) al 100 % en todas las páginas, rutas, metadatos y artículos.
- **Accesibilidad:** WCAG 2.2 Nivel AA como mínimo verificable.
- **Tooling Node.js:** `pnpm` obligatorio como gestor de paquetes; prohibido usar `npm`/`yarn` para instalar dependencias en el repo.
- **Privacidad:** Cero analíticas en esta versión; toda petición de cliente pasa por canales directos del negocio (WhatsApp, email, teléfono).

---

## 4. Enfoques Evaluados y Stack Elegido

Durante el diseño se evaluaron tres arquitecturas modernas y dos estrategias de animación:

| Alternativa | Resumen | Trade-offs | Decisión |
| --- | --- | --- | --- |
| **Stack A: Astro + islas React (`shadcn/ui`) + Tailwind CSS v4 + Oxc + Vitest + Playwright/axe** | Generación estática pura por ruta (0 KB JS en páginas informativas y Wiki), React + `shadcn/ui` solo donde hay interacción, Content Collections tipadas en Markdown bilingüe. | No usa la CLI unificada `vp` de `Vite+` como raíz (usa `astro` + `oxlint`/`oxfmt`/`vitest` vía `pnpm`), aunque Astro se apoya en Vite internamente. | **ELEGIDO** |
| **Stack B: `Vite+` (`vp`) puro + React + SSG propio** | Toolchain unificada `vp` (`Vite`, `Rolldown`, `Vitest`, `Oxc`) con app React completa y script propio de prerenderizado estático. | Envía React en páginas puramente de lectura (Wiki/legales) y exige mantener un pipeline propio de prerenderizado y carga de Markdown. | Descartado |
| **Stack C: `Vite+` + meta-framework React (`Vike` o `React Router v7` prerender)** | Delega enrutado y prerenderizado en un meta-framework React completo. | Añade acoplamiento y abstracción innecesaria para un sitio estático corporativo + Wiki sobre GitHub Pages y entra en fricción parcial con el CLI `vp`. | Descartado |

### Estrategia de animaciones
- **Elegido: Tailwind CSS v4 + CSS nativo + SVG ligero (sin `GSAP`).**
  - *Motivo:* conserva la ligereza extrema de Astro, evita peso y gestión de ciclo de vida de JS extra, y simplifica el cumplimiento estricto de `prefers-reduced-motion: reduce` (WCAG 2.3.3).
  - *Nota:* si en el futuro un componente puntual requiriera animación compleja por scroll, podría añadirse de forma aislada en una única isla sin reestructurar el proyecto.

---

## 5. Arquitectura del Sistema

### 5.1 Stack Tecnológico Concreto

- **Framework / Generador estático:** `Astro` (`output: 'static'`, `trailingSlash: 'always'`) para generar directorios limpios tipo `/es/contacto/index.html` compatibles de forma nativa con GitHub Pages y URLs canónicas consistentes. Soporte parametrizado de `SITE_URL` y `BASE_PATH` vía variables de entorno (`withBase()`) para permitir previsualizaciones previas en `<usuario-u-org>.github.io/<repo>/` sin romper rutas antes del cambio definitivo de DNS.
- **Lenguaje:** `TypeScript` en modo estricto (`astro/tsconfigs/strict`, `noUncheckedIndexedAccess: true`).
- **Estilos:** `Tailwind CSS v4` mediante `@tailwindcss/vite` (configuración CSS-first con `@theme` en `src/styles/global.css`), sin fuentes externas de Google Fonts (tipografías auto-alojadas vía `@fontsource/*` para eliminar peticiones a terceros, mejorar privacidad y garantizar estabilidad de renderizado/CLS).
- **UI Interactiva:** `React` (`@astrojs/react`) + `shadcn/ui` (primitivos accesibles para menús móviles/Sheets, acordeones FAQ, pestañas de segmentación y selector de idioma/filtros Wiki).
- **Contenido editorial:** Astro Content Collections con validación de esquema `Zod` para artículos bilingües de la Wiki/Blog en Markdown.
- **Calidad de código:**
  - `Oxlint` + `oxlint-tailwindcss` (linting estático de TS, JSX, accesibilidad y clases Tailwind v4).
  - `Oxfmt` + `@astrojs/compiler-rs` (`"astro": true` en `.oxfmtrc.json` para formateo unificado de `.astro`, `.ts`, `.tsx`, `.css`, `.json`, `.md`).
  - `astro check` + `tsc --noEmit`.
- **Testing y Accesibilidad:**
  - `Vitest` + `@testing-library/react` + `jsdom` (tests unitarios de lógica de negocio, paridad bilingüe de rutas/Wiki, generador de enlaces WhatsApp/mailto, generación de `llms.txt` y componentes React).
  - `Playwright` + `@axe-core/playwright` ejecutándose contra `astro preview` sobre `dist/` compilado: auditoría automática WCAG 2.2 AA (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`), pruebas de viewport móvil `320px` (reflow), navegación completa por teclado, foco visible y preferencia `prefers-reduced-motion`.

### 5.2 Estructura de Directorios Propuesta

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml              # CI: fmt, lint, check, test, build, a11y e2e -> GitHub Pages
├── public/
│   └── favicon.svg                 # Derivado del logotipo SVG vectorizado (CNAME se genera en build solo para prod)
├── src/
│   ├── assets/                     # SVGs propios e iconos optimizados
│   ├── components/
│   │   ├── brand/                  # Logotipo SVG vectorizado y diagramas de proceso
│   │   ├── layout/                 # Header, Footer, SkipLink, LanguageSwitcher, SEOHead
│   │   ├── sections/               # Secciones reutilizables (Hero, Pillars, MethodSteps, FAQ, DirectContactCTA)
│   │   ├── ui/                     # Componentes shadcn/ui (Button, Accordion, Tabs, Sheet, Card, Badge...)
│   │   └── wiki/                   # Tarjetas, buscador/filtro accesible por categoría, índice
│   ├── config/
│   │   └── site.ts                 # Fuente única de verdad (teléfono, WhatsApp, email, dirección, CIF/legal, horarios)
│   ├── content.config.ts           # Esquema Zod estricto (glob loader Astro 5) para colección `wiki`
│   ├── content/
│   │   └── wiki/
│   │       ├── es/*.md             # Artículos en español
│   │       └── ca/*.md             # Artículos paralelos en catalán (mismo `translationKey`)
│   ├── i18n/
│   │   ├── locales/
│   │   │   ├── es.ts               # Diccionario tipado español (estructura maestra)
│   │   │   └── ca.ts               # Diccionario tipado catalán (debe cumplir el mismo tipo TS exacto que `es.ts`)
│   │   ├── routes.ts               # Mapa bidireccional de equivalencias de rutas `es <-> ca` y `hreflang`
│   │   └── detect-language.ts      # Lógica pura testeable de detección de idioma y preferencia
│   ├── layouts/
│   │   ├── BaseLayout.astro        # Shell HTML5 semántico, landmarks, SEO/JSON-LD, View Transitions
│   │   └── WikiArticleLayout.astro # Layout específico de artículos educativos + TOC + CTA contextual
│   ├── lib/
│   │   ├── contact-links.ts        # Constructor tipado de enlaces `wa.me`, `mailto:` y `tel:` con mensajes pre-rellenados
│   │   ├── llms.ts                 # Generación de contenido estructurado para `/llms.txt` y `/llms-full.txt`
│   │   ├── schema.ts               # Constructores tipados de Schema.org JSON-LD
│   │   └── utils.ts                # Utilidad `cn()` de shadcn/ui
│   ├── pages/
│   │   ├── index.astro             # Raíz `/` con fallback español completo + detección temprana de dispositivo
│   │   ├── 404.astro               # Genera `/404.html` bilingüe para GitHub Pages
│   │   ├── llms.txt.ts             # Endpoint estático Astro que emite `/llms.txt`
│   │   ├── llms-full.txt.ts        # Endpoint estático Astro que emite `/llms-full.txt`
│   │   ├── robots.txt.ts           # Endpoint estático Astro que emite `/robots.txt` según entorno (prod vs staging)
│   │   ├── es/                     # Todas las páginas en español
│   │   └── ca/                     # Todas las páginas equivalentes en catalán
│   └── styles/
│       └── global.css              # Tailwind v4 `@import "tailwindcss"`, tokens `@theme`, estilos foco WCAG 2.2
├── tests/
│   ├── unit/                       # Vitest: i18n, paridad Wiki, contact-links, schema, llms, islas React
│   └── e2e/                        # Playwright + axe-core: WCAG 2.2 AA, teclado, 320px, redirección idioma
├── astro.config.mjs
├── components.json                 # Configuración shadcn/ui
├── .oxlintrc.json
├── .oxfmtrc.json
├── tsconfig.json
└── package.json
```

---

## 6. Arquitectura Bilingüe, Detección de Idioma y SEO/IA

### 6.1 Resolución del dilema "Detección automática + GitHub Pages estático + IAs"

GitHub Pages no permite negociación HTTP por cabecera `Accept-Language` en servidor. Si `/` fuera una página vacía que solo redirige con JS, muchos rastreadores de IA y buscadores no leerían contenido útil en la raíz. Se resuelve así:

1. **Rutas simétricas reales prerenderizadas:**
   - Todo el sitio existe en `/es/...` y `/ca/...` con slugs localizados (por ejemplo `/es/servicios/baterias-condensadores/` y `/ca/serveis/bateries-condensadors/`), enlazados mediante un mapa central tipado `src/i18n/routes.ts`.
   - Todas las páginas emiten etiquetas `<link rel="alternate" hreflang="es-ES" ...>`, `<link rel="alternate" hreflang="ca" ...>`, `<link rel="alternate" hreflang="x-default" href="https://www.iluroenergia.com/es/" />` y `<link rel="canonical" ... />` propio.
2. **Raíz `/` (`src/pages/index.astro`):**
   - Sirve en estático el contenido completo equivalente de inicio en español (con `<link rel="canonical" href="https://www.iluroenergia.com/es/" />` para evitar penalización de contenido duplicado) y enlaces directos visibles a `/es/` y `/ca/`. De este modo cualquier bot sin JS que entre a `www.iluroenergia.com/` lee el sitio completo y descubre ambas versiones.
   - Incluye un `<script is:inline>` mínimo y síncrono en `<head>` (antes del primer pintado) que únicamente se ejecuta en `/`:
     - Lee `localStorage.getItem('iluro_lang')`. Si existe (`'ca'` o `'es'`), redirige con `window.location.replace(...)` a `/ca/` o `/es/`.
     - Si no existe preferencia guardada, inspecciona `navigator.languages` / `navigator.language`: si el idioma preferido comienza por `ca` (p. ej. `ca`, `ca-ES`, `ca-AD`), redirige al instante a `/ca/`; en cualquier otro caso (español u otro idioma no soportado), redirige a `/es/`.
     - Si el navegador bloquea JS o es un bot, no redirige y muestra el contenido completo en español.
3. **Navegación directa y cambio manual:**
   - Una vez en `/es/...` o `/ca/...`, nunca se fuerza redirección automática. El selector de idioma en cabecera cambia a la URL equivalente exacta del otro idioma y guarda `'es'` o `'ca'` en `localStorage` para futuras visitas a `/`.
4. **Garantía de traducción al 100 %:**
   - Los diccionarios UI (`src/i18n/locales/ca.ts`) implementan el mismo tipo estricto de TypeScript que `es.ts`: si falta una clave, la compilación falla.
   - Los artículos de la Wiki (`src/content/wiki/`) requieren un `translationKey` compartido; un test automático de Vitest verifica en cada CI que toda entrada `es` tiene su pareja `ca` y viceversa, y que todas las rutas tienen su equivalencia declarada en `routes.ts`.

### 6.2 Visibilidad para Inteligencias Artificiales (GEO) y Buscadores (SEO)

- **HTML semántico puro:** jerarquía única `<h1>` por página, `<main>`, `<nav>`, `<article>`, `<section>`, `<dl>` para definiciones de conceptos en la Wiki, tablas semánticas cuando haya comparativas (ej. mercado libre vs regulado).
- **`/llms.txt` y `/llms-full.txt`:** generados automáticamente en tiempo de build a partir de `site.ts`, los servicios y los resúmenes/contenidos de la Wiki, siguiendo la convención abierta de `llmstxt.org`, en formato Markdown limpio y estructurado (incluyendo secciones claras en español y catalán sobre quién es Iluro Energía, qué ofrece, a quién atiende, ámbito España, diferenciadores y vías de contacto).
- **`robots.txt`:** permite el rastreo abierto e incluye la referencia al índice de `sitemap-index.xml` y nota de `llms.txt`.
- **Datos estructurados `Schema.org` (`JSON-LD`):**
  - Global / Portada: `Organization` + `ProfessionalService` (`areaServed: { "@type": "Country", "name": "Spain" }`, dirección Mataró, teléfono, email, `availableLanguage: ["es", "ca"]`).
  - Páginas de servicio: `Service` + `FAQPage` + `BreadcrumbList`.
  - Artículos Wiki: `Article` / `TechArticle` (`inLanguage: "es-ES" | "ca"`, fecha publicación/actualización, autoría corporativa Iluro Energía) + `FAQPage` (si el artículo tiene preguntas frecuentes) + `BreadcrumbList`.

---

## 7. Arquitectura de Información y Mapa de Páginas

Cada ruta tiene su versión completa en `/es/...` y `/ca/...`:

| Sección | Ruta ES | Ruta CA | Objetivo y contenido clave |
| --- | --- | --- | --- |
| **Inicio** | `/es/` | `/ca/` | Propuesta clara para PYMES y Particulares, CTAs directos, 3 pilares, método "de principio a fin" en 4 fases, diferenciadores (cercanía + agilidad), avance Wiki, FAQ, CTA colaboradores y contacto. |
| **Análisis de Facturas** | `/es/servicios/analisis-facturas/` | `/ca/serveis/analisi-factures/` | Para **PYMES y particulares** en toda España. Servicio gratuito y sin compromiso ejecutado **íntegramente por Iluro Energía** como consultoría independiente *multicomercializadora* (luz y gas). Qué revisamos, qué enviar en 30 s, ejemplo orientativo etiquetado como simulación, FAQ y CTA contextual. |
| **Baterías de Condensadores** | `/es/servicios/baterias-condensadores/` | `/ca/serveis/bateries-condensadors/` | Enfocado principalmente a **PYMES y negocios** (generadores habituales de energía reactiva penalizable) en España. Estudio gratuito y sin compromiso; el estudio técnico, dimensionamiento e instalación se realizan con **colaboradores técnicos especializados**, con acompañamiento continuo de Iluro Energía. Ejemplo orientativo, FAQ y CTA contextual. |
| **Estudio Fotovoltaica** | `/es/servicios/fotovoltaica/` | `/ca/serveis/fotovoltaica/` | Para **PYMES y particulares** en toda España. Estudio de rentabilidad **gratuito y sin compromiso** para valorar con honestidad si compensa o no. La viabilidad técnica, dimensionamiento e instalación se apoyan en **colaboradores técnicos especializados**, manteniendo Iluro Energía el acompañamiento de principio a fin. FAQ y CTA contextual. |
| **Nosotros y Método** | `/es/nosotros/` | `/ca/nosaltres/` | Historia/posicionamiento (Mataró, operativa en toda España), modelo independiente *multicomercializadora* en luz/gas + red de colaboradores técnicos en instalaciones, promesa de trato cercano, ágil respuesta y acompañamiento continuo. |
| **Colaboradores** | `/es/colaboradores/` | `/ca/col-laboradors/` | Dirigido a **comerciales independientes** (único requisito: estar dado de alta como **autónomo**). Modelo de comisiones aplicable a **los 4 ámbitos (luz, gas, baterías de condensadores y fotovoltaica)**, respaldo técnico y comercial de Iluro Energía y CTA directo. |
| **Wiki / Guías** | `/es/wiki/` | `/ca/wiki/` | Listado filtrable por perfil (*Todos / PYMES / Particulares*) y tema (*Facturas / Reactiva / Solar / Mercado*), con resumen claro y enlaces a artículos. |
| **Artículo Wiki** | `/es/wiki/[slug]/` | `/ca/wiki/[slug]/` | Guía práctica en lenguaje llano: *"En resumen"* al principio (ideal para humanos y IAs), desarrollo claro con ejemplos visuales SVG/tablas, preguntas frecuentes y bloque final *"¿Prefieres que revisemos tu factura gratis?"*. |
| **Contacto** | `/es/contacto/` | `/ca/contacte/` | Canales directos (Opción 3): selector guiado de consulta (PYME / Particular + tipo de servicio o Colaborador) que adapta los enlaces de WhatsApp y Email al instante, teléfono directo, dirección Mataró, horario y guía *"Qué mandarnos para empezar"*. |
| **Aviso Legal** | `/es/aviso-legal/` | `/ca/avis-legal/` | Datos identificativos Art. 10 LSSI-CE (razón social, NIF/CIF, domicilio, email, teléfono, datos de Registro Mercantil), condiciones de uso, propiedad intelectual y descargo de que la Wiki/ejemplos son informativos y no sustituyen el estudio personalizado. |
| **Privacidad** | `/es/privacidad/` | `/ca/privacitat/` | Política RGPD/LOPDGDD aplicable a comunicaciones directas por correo/teléfono/WhatsApp, tratamiento con colaboradores técnicos en instalaciones, plazos, derechos ARSOPL y reclamación ante AEPD. |
| **Cookies / Almacenamiento** | `/es/cookies/` | `/ca/galetes/` | Declaración transparente Art. 22.2 LSSI-CE / AEPD: confirmación explícita de **cero cookies de analítica o publicidad** y detalle del único dato técnico exento (`iluro_lang` en `localStorage` solo si el usuario elige idioma manualmente). |
| **Accesibilidad** | `/es/accesibilidad/` | `/ca/accessibilitat/` | Declaración voluntaria/informativa de conformidad objetivo **WCAG 2.2 Nivel AA**, medidas aplicadas y canal directo para comunicar cualquier barrera o solicitar asistencia alternativa. |

### Artículos iniciales planificados para la Wiki (en `es` y `ca`)
1. **Cómo entender tu factura de la luz paso a paso** *(potencia contratada, energía consumida, peajes, cargos e impuestos)*.
2. **Qué es la energía reactiva y por qué puede estar encareciendo la factura de tu empresa**.
3. **Mercado libre frente a mercado regulado (PVPC): qué conviene mirar antes de cambiar**.
4. **Qué es el código CUPS y qué partes de tu factura sirven para hacer un estudio de ahorro**.
5. **Cuándo sale realmente rentable instalar placas solares (y cuándo es mejor esperar)**.
6. **Cómo leer tu factura de gas y entender el término fijo y el variable**.

---

## 8. Sistema Visual, Vectorización del Logotipo y Paleta WCAG 2.2 AA

### 8.1 Logotipo Vectorizado
Partiendo del PNG proporcionado (`151x151`, bombilla amarilla formada por piezas de puzle con líneas separadoras blancas, pieza inferior izquierda en tono ámbar más suave, y casquillo gris carbón con sombra inferior):
- Se reconstruye manualmente como un componente SVG limpio (`src/components/brand/IluroLogo.astro` + exportación `public/favicon.svg`), manteniendo la silueta exacta de las piezas de puzle y el casquillo, optimizado en peso (< 3 KB) y con opción de animación sutil de entrada vía CSS cuando `prefers-reduced-motion: no-preference`.

### 8.2 Paleta de Colores Derivada y Verificada (WCAG 2.2 AA)

Extraída directamente de los colores dominantes medidos en el logotipo (`#FDC727` / `#F0C65A` en la bombilla y `#303030` en el casquillo) y ajustada para garantizar contrastes elevados en todo momento:

| Token Semántico | Valor HEX | Uso | Contraste verificado |
| --- | --- | --- | --- |
| `--color-bg` | `#FAFAF7` | Fondo general cálido neutro (evita blanco clínico duro) | Base |
| `--color-surface` | `#FFFFFF` | Tarjetas y bloques destacados | Base |
| `--color-surface-subtle` | `#F2F1EA` | Secciones alternas, bloques Wiki/resumen | Base |
| `--color-border` | `#DCDAD0` | Bordes de tarjetas y divisores suaves | >= 3:1 en controles críticos con `--color-border-strong` (`#75746E`) |
| `--color-ink` | `#1C1D1B` | Titulares y texto principal | **16.18:1** sobre `#FAFAF7` |
| `--color-charcoal` | `#303030` | Color exacto del casquillo; cabecera/footer oscuro o tarjetas énfasis | **12.62:1** sobre `#FAFAF7` |
| `--color-ink-muted` | `#52524E` | Subtítulos, metadatos, pies de texto | **7.51:1** sobre `#FAFAF7` |
| `--color-brand` | `#FDC727` | Color exacto de la bombilla; botones primarios, acentos gráficos, iconos sobre oscuro | **10.78:1** texto `#1C1D1B` sobre `#FDC727` / **8.41:1** `#FDC727` sobre `#303030` |
| `--color-brand-soft` | `#FFF8E1` | Fondos suaves de aviso, destacados "En resumen" o badges | **6.42:1** con texto `#7D5200` |
| `--color-brand-ink` | `#7D5200` | Enlaces, etiquetas y texto destacado ámbar sobre fondo claro *(nunca usar `#FDC727` como texto sobre blanco)* | **6.52:1** sobre `#FAFAF7` |
| `--color-eco` | `#14532D` | Acento secundario puntual para conceptos de ahorro/sostenibilidad/fotovoltaica | **8.71:1** sobre `#FAFAF7` |

### 8.3 Principios Visuales y Honestidad Gráfica
- Estilo editorial-técnico limpio, sereno y luminoso: jerarquía tipográfica clara, tarjetas con aire suficiente, iconos vectoriales consistentes (`lucide-react` / SVG a medida) y diagramas explicativos propios (anatomía de una factura, flujo de reactiva, esquema de acompañamiento en 4 pasos).
- **Regla de honestidad:** cualquier ejemplo numérico de ahorro, potencia o retorno solar llevará una etiqueta visible y explícita de **"Ejemplo orientativo / Simulación tipo"** hasta que el cliente incorpore casos reales documentados.
- Se dejará preparada la estructura de datos tipada (actualmente vacía/desactivada por bandera de configuración) para activar testimonios o casos de éxito reales en el futuro sin rediseñar secciones.

---

## 9. Flujo de Contacto Directo Guiado (Opción 3)

Sin formularios ni envío de PDFs en la web. En cada página de servicio y en `/contacto/` habrá una isla React ligera (`ContactRouter` construida con `shadcn/ui`) o grupo de enlaces semánticos accesibles que permite al visitante:

1. Seleccionar opcionalmente su **perfil** (`PYME` / `Particular` / `Colaborador`) y **tema** (`Análisis de factura luz/gas`, `Batería de condensadores`, `Estudio fotovoltaico`, `Consulta general`).
2. Pulsar directamente el canal que prefiera:
   - **WhatsApp:** enlace `https://wa.me/<NUMERO>?text=<MENSAJE_CODIFICADO>` pre-rellenado en el idioma actual (`es` o `ca`) con el perfil y servicio elegidos.
   - **Email:** enlace `mailto:<EMAIL>?subject=<ASUNTO>&body=<CUERPO>` pre-rellenado en el idioma actual, acompañado de un botón accesible **"Copiar correo"** con feedback vía `aria-live="polite"`.
   - **Teléfono:** enlace `tel:<TELEFONO>` visible con horario de atención.
3. Si el visitante no interactúa con el selector, los botones siguen funcionando igualmente con un mensaje base claro y válido (degradación progresiva: funciona incluso sin JS).
4. Junto a los botones directos (WhatsApp / Email / Teléfono) se mostrará una breve nota informativa de privacidad con enlace directo a `/es/privacidad/` (`/ca/privacitat/`).

---

## 10. Cumplimiento WCAG 2.2 Nivel AA (Checklist Arquitectónico)

1. **Perceptible:**
   - Contraste texto >= 4.5:1 (texto grande >= 3:1) y componentes UI/bordes activos >= 3:1 en toda la paleta.
   - Semántica estricta: un `<h1>`, orden de encabezados `h1 > h2 > h3` sin saltos, listas y tablas reales, SVGs decorativos con `aria-hidden="true"` y SVGs informativos con `<title>` / `aria-label` descriptivo.
   - **Reflow 320px (1.4.10):** diseño usable sin scroll horizontal a 320px CSS (o zoom 400 % en 1280px).
   - **Espaciado de texto (1.4.12):** los contenedores permiten incrementar interlineado y espaciado de letra sin solapar ni cortar textos.
2. **Operable:**
   - Enlace **"Saltar al contenido principal"** (*Skip to content*) visible al recibir foco.
   - **Foco visible y no oculto (2.4.7, 2.4.11, 2.4.12):** cabecera fija con `scroll-margin-top` en anclas, y anillo `focus-visible` de alto contraste (doble aro `#1C1D1B` / `#FDC727` o inversión equivalente sobre oscuro).
   - **Tamaño mínimo de objetivo (2.5.8):** todo botón, enlace de menú, pestaña, acordeón y botón de copia tiene área mínima táctil >= `44x44px` en móvil y >= `24x24px` (objetivo `>= 40px`) en escritorio.
   - **Sin movimiento obligatorio o intrusivo (2.3.3):** `@media (prefers-reduced-motion: reduce)` desactiva animaciones de entrada y transiciones de vista.
   - Toda isla React (`shadcn/ui` Sheet, Accordion, Tabs) operable 100 % con `Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape` y flechas según patrón WAI-ARIA.
3. **Comprensible:**
   - `<html lang="es">` o `<html lang="ca">` en cada página, y atributo `lang` en el botón de cambio de idioma cuando muestra el nombre en el otro idioma (3.1.2).
   - **Ayuda consistente (3.2.6):** canales de contacto directo presentes en la misma ubicación relativa de cabecera y pie en todo el sitio.
   - Lenguaje claro en la Wiki y etiquetado explícito de siglas técnicas (`CUPS`, `kW`, `kVAr`, `PVPC`) la primera vez que aparecen.
4. **Robusto:**
   - HTML válido sin IDs duplicados (`useId()` en islas React), anuncios `aria-live="polite"` al copiar datos o filtrar artículos de la Wiki.

---

## 11. Preparación para Futura Sección: Precio Diario del MWh (Media, Mínimo, Máximo)

Sin implementarla todavía, la arquitectura actual deja resuelto cómo integrarla en fase 2 manteniendo GitHub Pages al 100 %:

- Un workflow programado diario en GitHub Actions (`cron`) ejecutará un script TypeScript (`scripts/update-mwh.ts`) que consulte la fuente oficial mayorista/pública española (OMIE o REData `apidatos.ree.es`) en servidor CI (evitando problemas CORS en navegador y sin exponer tokens).
- El script guardará un JSON estático versionado (`src/data/mwh-daily.json`) con **fecha, precio medio, mínimo, máximo (€/MWh) y serie horaria**, disparando la regeneración estática de Astro para emitir `/es/precio-luz-hoy/` y `/ca/preu-llum-avui/` con HTML indexable por Google e IAs y una isla React (`shadcn/ui`) para tabla accesible y visualización SVG.

---

## 12. Despliegue en GitHub Pages, Dominio y CI/CD

- **Workflow `.github/workflows/deploy.yml`:**
  1. Checkout + `pnpm/action-setup` + Node LTS + `pnpm install --frozen-lockfile`.
  2. `pnpm format:check` (`oxfmt --check .`).
  3. `pnpm lint` (`oxlint .`).
  4. `pnpm typecheck` (`astro check && tsc --noEmit`).
  5. `pnpm test` (`vitest run`).
  6. `pnpm build` (`astro build` -> genera `dist/` con `sitemap-index.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `404.html`, y emite `CNAME` solo cuando el build apunta a producción `www.iluroenergia.com`; en previsualizaciones previas de staging usa `BASE_PATH` e inyecta `noindex` para evitar indexación prematura).
  7. `pnpm test:e2e` (`playwright test` contra `astro preview`: verifica navegación, selector de idioma, rutas `404`, enlaces WhatsApp/mailto, reflow `320px` y auditoría `axe-core` WCAG 2.2 AA en todas las rutas clave).
  8. Publicación oficial en GitHub Pages mediante `actions/upload-pages-artifact` y `actions/deploy-pages`.
- **Migración desde Google Sites y configuración DNS (documentada según guía oficial de GitHub Pages):**
  - El paso desde la web actual en Google Sites a GitHub Pages se realiza exclusivamente cambiando registros DNS, **sin tocar los registros de correo (`MX`, `SPF`, `DKIM`, `DMARC`)** para no interrumpir `info@iluroenergia.com`.
  - **Orden recomendado antes y durante el cambio:**
    1. **Verificación previa (`TXT`):** dar de alta en el proveedor DNS el registro `TXT` (`_github-pages-challenge-...`) que genera GitHub para verificar la propiedad del dominio y evitar secuestros de subdominio antes de vincularlo al repositorio.
    2. **Subdominio `www.iluroenergia.com`:** sustituir el registro `CNAME` actual de Google Sites en `www` por un `CNAME` apuntando a `<usuario-u-org>.github.io`.
    3. **Dominio raíz `iluroenergia.com`:** configurar los cuatro registros `A` oficiales de GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) —y opcionalmente sus cuatro `AAAA` IPv6 (`2606:50c0:8000::153` a `2606:50c0:8003::153`)— para que GitHub Pages redirija automáticamente `iluroenergia.com` -> `www.iluroenergia.com`.
    4. **Activación HTTPS:** tras la propagación DNS, configurar `www.iluroenergia.com` en *Settings > Pages* y activar **Enforce HTTPS**.
- **Rutas heredadas de Google Sites (corte limpio):**
  - Al no generar tráfico relevante la web anterior, se realiza un corte limpio sin archivos de redirección heredados; cualquier enlace antiguo de Google Sites aterrizará en la página `/404.html` bilingüe diseñada como aviso útil (*"Hemos renovado nuestra web"*) con accesos directos a Inicio, Servicios, Wiki y Contacto.

---

## 13. Decisiones Delegadas al Constructor y Datos Reales a Confirmar en `src/config/site.ts`

### Decisiones técnicas tomadas en el diseño (para tu validación)
- **Previsualización previa al cambio de DNS:** soporte de `SITE_URL` / `BASE_PATH` por entorno (helper `withBase()`), omitiendo `CNAME` y marcando `noindex` cuando se compile en modo *staging* antes de apuntar `www.iluroenergia.com`.
- **Corte limpio en URLs antiguas de Google Sites:** uso de `/404.html` bilingüe orientativo en lugar de mantener puentes estáticos por cada ruta heredada.
- **Tipografías auto-alojadas (`@fontsource`)** en vez de CDN externo para preservar privacidad total (0 peticiones a Google Fonts), evitar cookies/rastreo y mejorar rendimiento/CLS.
- **Raíz `/` indexable en español + detección temprana antes de pintar (`<script is:inline>`)** para compatibilizar la detección automática de dispositivo con crawlers de IAs y buscadores en GitHub Pages.
- **Generación automática de `/llms.txt` y `/llms-full.txt`** en el propio build a partir de servicios y Wiki, evitando desincronizaciones manuales.

### Lo que queda a criterio del equipo constructor durante la planificación/implementación
- Elección exacta de familias tipográficas locales (`@fontsource`) con soporte completo de castellano y catalán (p. ej. `l·l`, `ç`, tildes y guiones), peso ligero y alta legibilidad.
- Desglose interno de componentes `.astro` vs `.tsx` y diseño exacto de las ilustraciones/diagramas vectoriales explicativos.
- Redacción detallada del contenido de los 6 artículos iniciales de la Wiki y textos finales de página siguiendo los criterios editoriales aquí fijados.
- Diseño específico de los casos de prueba unitarios y E2E dentro del marco fijado (`Vitest` + `Playwright` + `axe-core`).

### Datos reales de Iluro Energía centralizados en `src/config/site.ts`
Para mantener la transparencia y no inventar datos legales o de contacto:
- **Confirmados ya por el cliente:**
  - **Correo electrónico:** `info@iluroenergia.com`
  - **WhatsApp comercial:** `+34 665 29 10 75` (`https://wa.me/34665291075`)
  - **Horario de atención al cliente:** `08:00–14:00`
- **Constantes de la web pública anterior (pendientes de confirmación final si siguen vigentes):**
  - Teléfono fijo `93 742 40 91` y dirección `Carrer d'Esteve Albert, 5, 08304 Mataró (Barcelona)`.
- **Pendientes antes del despliegue definitivo en producción (`www.iluroenergia.com`):**
  1. **Confirmar días del horario `08:00–14:00`** (p. ej. lunes a viernes) y si mantenemos visible el teléfono fijo `93 742 40 91` junto al WhatsApp `+34 665 29 10 75`.
  2. **Datos legales obligatorios (LSSI-CE y RGPD):** Razón social exacta (p. ej. *Iluro Energía S.L.*), **NIF/CIF**, datos de inscripción en el **Registro Mercantil**, y validación final de los textos de Aviso Legal, Privacidad (incluyendo uso de WhatsApp y comunicación a colaboradores técnicos) y Cookies por gestoría/asesoría legal del cliente antes de publicar.
  3. **Cuenta/repositorio de GitHub** donde se activará GitHub Pages y ejecución del cambio de registros DNS en el proveedor del dominio.
