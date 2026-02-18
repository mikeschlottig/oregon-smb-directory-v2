import type { APIRoute } from 'astro';
import { getBusinessById } from '../../../lib/db';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export const GET: APIRoute = async ({ params, locals }) => {
  const db = locals.runtime.env.DB;
  const id = params.id;

  if (!id) {
    return Response.json({ error: 'Missing id', code: 400 }, { status: 400, headers: corsHeaders() });
  }

  try {
    const business = await getBusinessById(db, id);
    
    if (!business) {
      return Response.json({ error: 'Business not found', code: 404 }, { status: 404, headers: corsHeaders() });
    }
    
    return Response.json({ business }, { headers: corsHeaders() });
  } catch (err) {
    console.error('GET /api/business/[id] error:', err);
    return Response.json({ error: 'Failed to fetch business', code: 500 }, { status: 500, headers: corsHeaders() });
  }
};

export const OPTIONS: APIRoute = async () => {
  return new Response(null, { headers: corsHeaders() });
};
