import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { PRODUCTION_DOMAIN, resolveBuildEnv } from './src/lib/build-env.ts';
import { satteriWrapTablesPlugin } from './src/lib/rehype-wrap-tables.ts';
import { createSitemapSerializer } from './src/lib/sitemap.ts';

const buildEnv = resolveBuildEnv();
const rootDispatcherUrl = `${buildEnv.siteUrl}${buildEnv.basePath}`;

/**
 * Emit `dist/CNAME` only when building for the canonical custom domain at root `/`.
 */
function conditionalCnameIntegration(env) {
  return {
    name: 'iluro-conditional-cname',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        if (!env.isProductionDomain) {
          logger.info('Skipping dist/CNAME (non-production build target).');
          return;
        }
        const outDir = fileURLToPath(dir);
        await writeFile(path.join(outDir, 'CNAME'), `${PRODUCTION_DOMAIN}\n`, 'utf8');
        logger.info(`Emitted dist/CNAME for ${PRODUCTION_DOMAIN}`);
      },
    },
  };
}

/**
 * Register the keyboard-accessible Markdown table wrapper plugin on Astro 7's Sätteri processor.
 */
function satteriTableWrapIntegration() {
  return {
    name: 'iluro-wrap-tables',
    hooks: {
      'astro:config:setup': ({ config }) => {
        const processor = config.markdown?.processor;
        if (
          processor &&
          processor.name === 'satteri' &&
          Array.isArray(processor.options?.hastPlugins)
        ) {
          processor.options.hastPlugins.push(satteriWrapTablesPlugin);
        }
      },
    },
  };
}

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  site: buildEnv.siteUrl,
  base: buildEnv.basePath,
  i18n: {
    locales: ['es', 'ca'],
    defaultLocale: 'es',
    routing: {
      prefixDefaultLocale: true,
    },
  },
  integrations: [
    react(),
    sitemap({
      i18n: {
        defaultLocale: 'es',
        locales: {
          es: 'es-ES',
          ca: 'ca',
        },
      },
      filter: (page) => page !== rootDispatcherUrl && !page.endsWith('.json'),
      serialize: createSitemapSerializer({
        siteUrl: buildEnv.siteUrl,
        basePath: buildEnv.basePath,
      }),
    }),
    conditionalCnameIntegration(buildEnv),
    satteriTableWrapIntegration(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
