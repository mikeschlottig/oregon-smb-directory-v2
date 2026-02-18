// ============================================================
// lib/db.ts — D1 query helpers
// All database access goes through here — never inline SQL in pages/components
// ============================================================

import type { Business, BusinessParsed, CuratedBusiness } from '../types';
import { DEFAULT_PAGE_SIZE, SEARCH_RESULT_LIMIT } from '../types';

function parseBusiness(row: Business): BusinessParsed {
  return {
    ...row,
    services: JSON.parse(row.services ?? '[]'),
  };
}

// ----------------------------------------------------------
// LISTINGS — cursor-based pagination
// ----------------------------------------------------------

export async function getListings(
  db: D1Database,
  options: {
    city?:     string;
    industry?: string;
    cursor?:   string;
    limit?:    number;
  }
): Promise<{ businesses: BusinessParsed[]; nextCursor: string | null; total: number }> {
  const limit = options.limit ?? DEFAULT_PAGE_SIZE;

  let countSql = 'SELECT COUNT(*) as total FROM businesses WHERE 1=1';
  let listSql  = 'SELECT * FROM businesses WHERE 1=1';
  const params: string[] = [];

  if (options.city) {
    countSql += ' AND LOWER(city) = LOWER(?)';
    listSql  += ' AND LOWER(city) = LOWER(?)';
    params.push(options.city);
  }

  if (options.industry) {
    countSql += ' AND industry = ?';
    listSql  += ' AND industry = ?';
    params.push(options.industry);
  }

  if (options.cursor) {
    listSql += ' AND id > ?';
    params.push(options.cursor);
  }

  listSql += ' ORDER BY id ASC LIMIT ?';

  const [countResult, rows] = await Promise.all([
    db.prepare(countSql).bind(...params.slice(0, options.cursor ? params.length - 1 : params.length)).first<{ total: number }>(),
    db.prepare(listSql).bind(...params, String(limit + 1)).all<Business>(),
  ]);

  const businesses = rows.results ?? [];
  const hasMore    = businesses.length > limit;
  const page       = businesses.slice(0, limit).map(parseBusiness);
  const nextCursor = hasMore ? page[page.length - 1].id : null;

  return {
    businesses: page,
    nextCursor,
    total: countResult?.total ?? 0,
  };
}

// ----------------------------------------------------------
// SINGLE BUSINESS
// ----------------------------------------------------------

export async function getBusinessById(
  db: D1Database,
  id: string
): Promise<BusinessParsed | null> {
  const row = await db
    .prepare('SELECT * FROM businesses WHERE id = ?')
    .bind(id)
    .first<Business>();

  return row ? parseBusiness(row) : null;
}

// ----------------------------------------------------------
// SEARCH — LIKE across name, city, industry, services
// ----------------------------------------------------------

export async function searchBusinesses(
  db: D1Database,
  query: string,
  limit = SEARCH_RESULT_LIMIT
): Promise<BusinessParsed[]> {
  const term = `%${query}%`;
  const rows = await db
    .prepare(`
      SELECT * FROM businesses
      WHERE name LIKE ?
         OR city LIKE ?
         OR industry LIKE ?
         OR services LIKE ?
      LIMIT ?
    `)
    .bind(term, term, term, term, limit)
    .all<Business>();

  return (rows.results ?? []).map(parseBusiness);
}

// ----------------------------------------------------------
// CURATED LIST — satellite site query
// ----------------------------------------------------------

export async function getCuratedList(
  db: D1Database,
  listSlug: string
): Promise<CuratedBusiness[]> {
  const rows = await db
    .prepare(`
      SELECT b.*, cl.notes, cl.rank, cl.list_slug, cl.list_name, cl.domain
      FROM businesses b
      JOIN curated_lists cl ON b.id = cl.business_id
      WHERE cl.list_slug = ?
      ORDER BY cl.rank ASC
    `)
    .bind(listSlug)
    .all<Business & { notes: string | null; rank: number | null; list_slug: string; list_name: string; domain: string }>();

  return (rows.results ?? []).map((row) => ({
    ...parseBusiness(row),
    notes:     row.notes,
    rank:      row.rank,
    list_slug: row.list_slug,
    list_name: row.list_name,
    domain:    row.domain,
  }));
}
