// ============================================================
// CONFIG TYPES — Environment, R2 URLs, constants
// ============================================================

import type { City, Industry } from './domain';

// ----------------------------------------------------------
// CLOUDFLARE ENV
// Run `npm run cf-typegen` to regenerate after wrangler.jsonc changes
// Never hand-write this — wrangler generates it
// Import Env from worker-configuration.d.ts (global)
// ----------------------------------------------------------

// ----------------------------------------------------------
// R2 IMAGE URLS
// ----------------------------------------------------------

export const R2_BASE_URL = 'https://images.oregonsmbdirectory.com';

export const CITY_IMAGES: Record<City, string> = {
  'Medford':     `${R2_BASE_URL}/cities/medford.jpg`,          // TODO: upload
  'Portland':    `${R2_BASE_URL}/cities/portland.jpg`,         // TODO: upload
  'Grants Pass': `${R2_BASE_URL}/GrantsPass-Aerial-Bridge.png`, // live
  'Eugene':      `${R2_BASE_URL}/cities/eugene.jpg`,           // TODO: upload
  'Salem':       `${R2_BASE_URL}/cities/salem.jpg`,            // TODO: upload
  'Roseburg':    `${R2_BASE_URL}/cities/roseburg.jpg`,         // TODO: upload
};

export const INDUSTRY_IMAGES: Record<Industry, string> = {
  'electricians':        `${R2_BASE_URL}/industries/electricians.jpg`,        // TODO: upload
  'plumbers':            `${R2_BASE_URL}/industries/plumbers.jpg`,            // TODO: upload
  'roofers':             `${R2_BASE_URL}/industries/roofers.jpg`,             // TODO: upload
  'general-contractors': `${R2_BASE_URL}/industries/general-contractors.jpg`, // TODO: upload
  'real-estate':         `${R2_BASE_URL}/industries/real-estate.jpg`,         // TODO: upload
  'legal-services':      `${R2_BASE_URL}/industries/legal-services.jpg`,      // TODO: upload
};

export const HERO_IMAGE = `${R2_BASE_URL}/mt.hood.jpg`;

// ----------------------------------------------------------
// PAGINATION
// ----------------------------------------------------------

export const DEFAULT_PAGE_SIZE = 20;
export const SEARCH_RESULT_LIMIT = 10;

// ----------------------------------------------------------
// SEO
// ----------------------------------------------------------

export const SITE_URL        = 'https://oregonsmbdirectory.com';
export const SITE_NAME       = 'Oregon SMB Directory';
export const SITE_DESCRIPTION = 'The most comprehensive directory of local businesses across Oregon — electricians, plumbers, contractors, real estate agents, attorneys, and more.';

// ----------------------------------------------------------
// CHATBOT
// ----------------------------------------------------------

export const CHAT_MODEL = '@cf/meta/llama-3.1-8b-instruct';

export const CHAT_RESEARCH_DOCS = [
  'research/oregon-business-directory-overview.md',
  'research/cities.md',
  'research/industries.md',
];

export const CHAT_SYSTEM_PROMPT = `You are a helpful assistant for the Oregon SMB Directory (oregonsmbdirectory.com). 
You help users find local businesses across Oregon including electricians, plumbers, roofers, general contractors, real estate agents, and law firms.
You have access to research documents about the directory to answer questions.
Be friendly, concise, and helpful.`;
