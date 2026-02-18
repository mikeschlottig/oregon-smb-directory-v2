// ============================================================
// API TYPES — Request/Response shapes for all Worker endpoints
// ============================================================

import type { BusinessParsed, CuratedBusiness } from './domain';

// ----------------------------------------------------------
// /api/listings
// ----------------------------------------------------------

export interface ListingsRequest {
  city?:     string;
  industry?: string;
  cursor?:   string;   // last business `id` from previous page
  limit?:    number;   // default 20
}

export interface ListingsResponse {
  businesses: BusinessParsed[];
  nextCursor: string | null;
  total:      number;
  city?:      string;
  industry?:  string;
}

// ----------------------------------------------------------
// /api/search
// ----------------------------------------------------------

export interface SearchRequest {
  q:      string;   // min 2 chars
  limit?: number;   // default 10
}

export interface SearchResponse {
  results: BusinessParsed[];
  query:   string;
  count:   number;
}

// ----------------------------------------------------------
// /api/business/[id]
// ----------------------------------------------------------

export interface BusinessDetailResponse {
  business: BusinessParsed | null;
}

// ----------------------------------------------------------
// /api/curated/[list-slug]
// ----------------------------------------------------------

export interface CuratedListRequest {
  slug:    string;
  domain?: string;
}

export interface CuratedListResponse {
  businesses: CuratedBusiness[];
  list_name:  string;
  list_slug:  string;
  domain:     string;
  count:      number;
}

// ----------------------------------------------------------
// ERROR
// ----------------------------------------------------------

export interface ApiError {
  error: string;
  code:  number;
}
