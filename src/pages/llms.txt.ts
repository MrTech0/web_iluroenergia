import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { resolveBuildEnv } from '@/lib/build-env';
import { renderLlmsTxt, toLlmsWikiEntries } from '@/lib/llms';

export const GET: APIRoute = async () => {
  const { siteUrl, basePath } = resolveBuildEnv();
  const entries = await getCollection('wiki');
  const articles = toLlmsWikiEntries(entries);
  const body = renderLlmsTxt({ siteUrl, basePath, articles });

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
