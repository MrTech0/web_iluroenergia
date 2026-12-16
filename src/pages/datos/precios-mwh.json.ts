import type { APIRoute } from 'astro';
import { loadMwhPriceSnapshot } from '@/lib/mwh-store';

export const GET: APIRoute = async () => {
  const snapshot = loadMwhPriceSnapshot();

  return new Response(`${JSON.stringify(snapshot)}\n`, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
