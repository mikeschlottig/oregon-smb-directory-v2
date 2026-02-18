// ============================================================
// DOMAIN TYPES — Oregon SMB Directory v2
// Source of truth: D1 schema + ADR-001
// Never hardcode these values — always import from here
// ============================================================

// ----------------------------------------------------------
// ENUMS — Valid values enforced at the type level
// ----------------------------------------------------------

export const INDUSTRIES = [
  'electricians',
  'plumbers',
  'roofers',
  'general-contractors',
  'real-estate',
  'legal-services',
] as const;

export type Industry = typeof INDUSTRIES[number];

export const INDUSTRY_LABELS: Record<Industry, string> = {
  'electricians':        'Electricians',
  'plumbers':            'Plumbers',
  'roofers':             'Roofers',
  'general-contractors': 'General Contractors',
  'real-estate':         'Real Estate Agents',
  'legal-services':      'Law Firms',
};

export const INDUSTRY_ID_LABELS: Record<Industry, string> = {
  'electricians':        'Electricians',
  'plumbers':            'Plumbers',
  'roofers':             'Roofers',
  'general-contractors': 'GeneralContractors',
  'real-estate':         'RealEstateAgents',
  'legal-services':      'LawFirms',
};

export const CITIES = [
  'Medford',
  'Portland',
  'Grants Pass',
  'Eugene',
  'Salem',
  'Roseburg',
] as const;

export type City = typeof CITIES[number];

export const CITY_SLUGS: Record<City, string> = {
  'Medford':     'medford',
  'Portland':    'portland',
  'Grants Pass': 'grants-pass',
  'Eugene':      'eugene',
  'Salem':       'salem',
  'Roseburg':    'roseburg',
};

// ----------------------------------------------------------
// BUSINESS — mirrors D1 `businesses` table exactly
// ----------------------------------------------------------

export interface Business {
  id:               string;
  name:             string;
  city:             string;
  state:            string;
  industry:         Industry;
  services:         string;        // JSON array as TEXT — parse before use
  verified:         boolean;
  website:          string | null;
  yearsInBusiness:  number | null;
  phone:            string | null;
  address:          string | null;
  email:            string | null;
  rating:           number | null;
  reviewCount:      number | null;
  licenseNumber:    string | null;
  bbbRating:        string | null;
  emergencyService: boolean;
  created_at:       string;
  updated_at:       string;
}

export interface BusinessParsed extends Omit<Business, 'services'> {
  services: string[];
}

// ----------------------------------------------------------
// BLOG POST — mirrors D1 `blog_posts` table exactly
// ----------------------------------------------------------

export interface BlogPost {
  id:               string;
  title:            string;
  slug:             string;
  content:          string;
  excerpt:          string | null;
  status:           'draft' | 'published';
  featured_image:   string | null;
  author:           string;
  tags:             string | null;  // JSON array as TEXT
  meta_title:       string | null;
  meta_description: string | null;
  created_at:       string;
  updated_at:       string;
  published_at:     string | null;
}

export interface BlogPostParsed extends Omit<BlogPost, 'tags'> {
  tags: string[];
}

// ----------------------------------------------------------
// CURATED LIST — satellite site editorial layer
// mirrors D1 `curated_lists` table exactly
// ----------------------------------------------------------

export interface CuratedListEntry {
  id:          string;
  business_id: string;
  list_slug:   string;
  list_name:   string;
  domain:      string;
  notes:       string | null;
  rank:        number | null;
  created_at:  string;
}

export interface CuratedBusiness extends BusinessParsed {
  notes:     string | null;
  rank:      number | null;
  list_slug: string;
  list_name: string;
  domain:    string;
}

// ----------------------------------------------------------
// MDX BLOG FRONTMATTER — Astro content collections
// ----------------------------------------------------------

export interface BlogFrontmatter {
  title:         string;
  publishedAt:   string;
  excerpt:       string;
  featuredImage: string;   // R2 URL
  tags:          string[];
  author?:       string;
  metaTitle?:    string;
  metaDesc?:     string;
  draft?:        boolean;
}
