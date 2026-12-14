import type { APIRoute } from 'astro';
import { resolveBuildEnv } from '@/lib/build-env';
import { renderRobotsTxt } from '@/lib/llms';

export const GET: APIRoute = () => {
  const buildEnv = resolveBuildEnv();
  const body = renderRobotsTxt(buildEnv);

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
