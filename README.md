# Iluro Energía — Web Corporativa Bilingüe (ES / CA)

Sitio web estático bilingüe (**Español** `/es/` y **Català** `/ca/`) para **Iluro Energía** (sede en Mataró, operativa en toda España para PYMES y particulares), construido con Astro 7, React 19, Tailwind CSS v4 y Radix UI, verificable bajo WCAG 2.2 AA.

---

## 1. Comandos `pnpm` / Available Scripts

Requiere **Node.js `>= 22`** y **pnpm `12.x`** (`packageManager` en `package.json`).

| Comando             | Descripción / Purpose                                                          |
| ------------------- | ------------------------------------------------------------------------------ |
| `pnpm dev`          | Servidor de desarrollo local (`astro dev`)                                     |
| `pnpm build`        | Compila el sitio estático en `dist/` (`astro build`)                           |
| `pnpm preview`      | Sirve `dist/` localmente en `http://localhost:4321`                            |
| `pnpm format`       | Formatea el código con `oxfmt`                                                 |
| `pnpm format:check` | Verifica formato sin modificar archivos (`oxfmt --check .`)                    |
| `pnpm lint`         | Ejecuta `oxlint` (TypeScript, React, `jsx-a11y`, Tailwind CSS)                 |
| `pnpm check`        | Ejecuta `astro check && tsc --noEmit`                                          |
| `pnpm test`         | Ejecuta la suite unitaria y SSR en Vitest (`tests/unit/`)                      |
| `pnpm test:e2e`     | Ejecuta la suite Playwright + `@axe-core/playwright` WCAG 2.2 AA sobre `dist/` |

---

## 2. Variables de entorno: Staging vs. Producción

El comportamiento SEO y de rutas se controla mediante `SITE_URL` y `BASE_PATH` (resueltas en [`src/lib/build-env.ts`](src/lib/build-env.ts)):

| Entorno                               | `SITE_URL`                     | `BASE_PATH` | `dist/CNAME`                     | `robots.txt`            | `<meta name="robots">` |
| ------------------------------------- | ------------------------------ | ----------- | -------------------------------- | ----------------------- | ---------------------- |
| **Producción** (por defecto en local) | `https://www.iluroenergia.com` | `/`         | Emitido (`www.iluroenergia.com`) | `Allow: /` + `Sitemap:` | `index, follow`        |
| **Staging** (GitHub Pages subpath)    | `https://<owner>.github.io`    | `/<repo>/`  | Omitido                          | `Disallow: /`           | `noindex, nofollow`    |

### Variables en GitHub Actions (`Settings → Secrets and variables → Actions → Variables`)

El flujo [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) usa valores staging seguros por defecto cuando las variables no están definidas:

- **Staging inicial:** no requiere variables (`SITE_URL` toma `https://<owner>.github.io` y `BASE_PATH` toma `/<repo>/`).
- **Cutover a producción:** definir en el repositorio:
  - `SITE_URL` = `https://www.iluroenergia.com`
  - `BASE_PATH` = `/`

Para probar localmente el build de staging en PowerShell:

```powershell
$env:SITE_URL = "https://org.github.io"
$env:BASE_PATH = "/web_iluroenergia/"
pnpm build; pnpm test:e2e
```

---

## 3. Checklist previo al lanzamiento (`src/config/site.ts`)

Antes de activar el dominio en producción, confirmar y actualizar [`src/config/site.ts`](src/config/site.ts):

- [ ] **NIF / CIF definitivo:** sustituir `legal.nifValue` y cambiar `legal.nifPending` a `false`.
- [ ] **Datos del Registro Mercantil:** sustituir `legal.registryValue` y cambiar `legal.registryPending` a `false`.
- [ ] **Teléfono fijo y horario:** confirmar que el teléfono fijo `93 742 40 91` (`+34937424091`) y la atención telefónica de **lunes a viernes (`08:00–14:00`)** siguen vigentes. Si cambian los días de la semana (p. ej. fuera de lunes–viernes), actualizar también [`src/lib/llms.ts`](src/lib/llms.ts) y [`src/lib/schema.ts`](src/lib/schema.ts).
- [ ] **Canal WhatsApp y correo:** verificar `info@iluroenergia.com` y `+34 665 29 10 75`.

---

## 4. Cutover DNS: Google Sites → GitHub Pages (`www.iluroenergia.com`)

Seguir este orden para evitar caídas de HTTPS, pérdida de correo corporativo o secuestro de subdominio:

1. **Verificación del dominio en GitHub (antes de tocar DNS públicos):**
   - En GitHub (`Settings → Pages` o `Organization → Verified & approved domains`), añadir `www.iluroenergia.com` y crear el registro `TXT` `_github-pages-challenge-<org>` en el proveedor DNS. Esperar a que GitHub confirme la verificación.
2. **Preservar el correo corporativo (NO modificar ni borrar):**
   - Mantener intactos todos los registros **`MX`**, **`TXT` (`SPF`)**, **`DKIM`** y **`DMARC`** actuales del dominio.
3. **Configurar variables de producción y desplegar en GitHub Actions:**
   - Establecer las repository variables `SITE_URL=https://www.iluroenergia.com` y `BASE_PATH=/`.
   - Ejecutar `workflow_dispatch` (o push a `main`) para generar `dist/CNAME` con `www.iluroenergia.com`, `robots.txt` indexable y URLs canónicas en `/`.
4. **Actualizar registros DNS web (bajando TTL previamente a `300s` si es posible):**
   - **Subdominio `www`:** crear/actualizar registro `CNAME` de `www` apuntando a `<owner>.github.io.` (en sustitución del destino de Google Sites `ghs.googlehosted.com.`).
   - **Dominio apex (`iluroenergia.com`):** configurar los 4 registros `A` oficiales de GitHub Pages:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - _(Opcional IPv6)_ Registros `AAAA` oficiales de GitHub Pages:
     - `2606:50c0:8000::153`
     - `2606:50c0:8001::153`
     - `2606:50c0:8002::153`
     - `2606:50c0:8003::153`
5. **Activar HTTPS y verificar:**
   - En `Settings → Pages`, introducir `www.iluroenergia.com` como Custom domain y activar **Enforce HTTPS** en cuanto el certificado Let's Encrypt se emita.
   - Comprobar redirección `https://iluroenergia.com` → `https://www.iluroenergia.com`, `/robots.txt`, `/sitemap-index.xml`, `/llms.txt` y `/404.html`.
