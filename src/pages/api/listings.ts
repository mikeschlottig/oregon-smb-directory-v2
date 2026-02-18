import type { APIRoute } from 'astro';
import { getListings } from '../../lib/db';
import { DEFAULT_PAGE_SIZE } from '../../types';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export const GET: APIRoute = async ({ request, locals }) => {
  const db = locals.runtime.env.DB;
  const url = new URL(request.url);

  const city     = url.searchParams.get('city')     ?? undefined;
  const industry = url.searchParams.get('industry') ?? undefined;
  const cursor   = url.searchParams.get('cursor')   ?? undefined;
  const limit    = Math.min(Number(url.searchParams.get('limit') ?? DEFAULT_PAGE_SIZE), 50);

  try {
    const result = await getListings(db, { city, industry, cursor, limit });
    return Response.json(result, { headers: corsHeaders() });
  } catch (err) {
    console.error('GET /api/listings error:', err);
    return Response.json({ error: 'Failed to fetch listings', code: 500 }, { status: 500, headers: corsHeaders() });
  }
};

export const OPTIONS: APIRoute = async () => {
  return new Response(null, { headers: corsHeaders() });
};
