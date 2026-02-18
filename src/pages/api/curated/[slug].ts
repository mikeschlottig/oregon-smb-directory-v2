import type { APIRoute } from 'astro';
import { getCuratedList } from '../../../lib/db';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export const GET: APIRoute = async ({ params, locals }) => {
  const db = locals.runtime.env.DB;
  const slug = params.slug;

  if (!slug) {
    return Response.json({ error: 'Missing slug', code: 400 }, { status: 400, headers: corsHeaders() });
  }

  try {
    const businesses = await getCuratedList(db, slug);

    if (businesses.length === 0) {
      return Response.json(
        { businesses: [], list_name: '', list_slug: slug, domain: '', count: 0 },
        { headers: corsHeaders() }
      );
    }

    return Response.json({
      businesses,
      list_name: businesses[0].list_name,
      list_slug: slug,
      domain:    businesses[0].domain,
      count:     businesses.length,
    }, { headers: corsHeaders() });
  } catch (err) {
    console.error('GET /api/curated/[slug] error:', err);
    return Response.json({ error: 'Failed to fetch curated list', code: 500 }, { status: 500, headers: corsHeaders() });
  }
};

export const OPTIONS: APIRoute = async () => {
  return new Response(null, { headers: corsHeaders() });
};
