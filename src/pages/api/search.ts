import type { APIRoute } from 'astro';
import { searchBusinesses } from '../../lib/db';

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
  const q   = url.searchParams.get('q') ?? '';

  if (q.length < 2) {
    return Response.json({ results: [], query: q, count: 0 }, { headers: corsHeaders() });
  }

  try {
    const results = await searchBusinesses(db, q);
    return Response.json({ results, query: q, count: results.length }, { headers: corsHeaders() });
  } catch (err) {
    console.error('GET /api/search error:', err);
    return Response.json({ error: 'Search failed', code: 500 }, { status: 500, headers: corsHeaders() });
  }
};

export const OPTIONS: APIRoute = async () => {
  return new Response(null, { headers: corsHeaders() });
};
