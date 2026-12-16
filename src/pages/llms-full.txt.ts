import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { resolveBuildEnv } from '@/lib/build-env';
import { renderLlmsFullTxt, toLlmsWikiEntries } from '@/lib/llms';
import { loadMwhPriceSnapshot } from '@/lib/mwh-store';

export const GET: APIRoute = async () => {
  const { siteUrl, basePath } = resolveBuildEnv();
  const entries = await getCollection('wiki');
  const articles = toLlmsWikiEntries(entries);
  const mwhSnapshot = loadMwhPriceSnapshot();
  const body = renderLlmsFullTxt({ siteUrl, basePath, articles, mwhSnapshot });

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
