# Session Handoff — Oregon SMB Directory v2
**Date:** 2026-02-17  
**Status:** Dev server live at localhost:4321

---

## What's Done

### Infrastructure
- Astro 5.17.1 + @astrojs/cloudflare adapter — hybrid SSR/static
- wrangler.jsonc fully wired: D1 + R2 + Durable Object bindings
- Tailwind + React integrations installed and configured
- Dev server confirmed working

### Cloudflare Resources (live)
| Resource | ID |
|----------|----|
| D1 oregon-smb-directory | 7fc369ad-7c69-4a2d-b5e0-825535c6a094 |
| R2 oregon-website-images | WNAM, images.oregonsmbdirectory.com |
| Account | a5335954d3ced04c5f63a35b0454c266 |

### D1 Schema (FROZEN — 2,427 listings)
- businesses — core listings
- blog_posts — CMS mirror (MDX is primary)
- curated_lists — satellite network editorial layer (created this session)

### Code Written
- src/types/ — domain, api, config, index (single import point)
- src/lib/db.ts — getListings (cursor), getBusinessById, searchBusinesses, getCuratedList
- src/lib/r2.ts — all image URL helpers
- src/pages/api/ — listings, search, business/[id], curated/[slug]
- src/content/config.ts — blog collection Zod schema
- src/layouts/Base.astro — full layout: nav, footer, SEO meta, Tailwind import
- src/pages/index.astro — placeholder homepage (prerender = true)

---

## What's Next (Priority Order)

1. Homepage — hero (R2 image + search bar), city grid, industry grid
2. SearchBar.tsx — React Island, debounced, hits /api/search
3. /[city]/[industry].astro — SSR listings page + ListingsGrid island (infinite scroll)
4. BusinessCard.astro + BusinessModal.tsx — tile + modal (ref: SO Roofers HTML pattern)
5. /business/[id].astro — SSR individual listing (permanent URLs for SEO + satellite links)
6. /[city]/index.astro — static city landing pages
7. ChatAgent.ts — Durable Object, general assistant, R2 research docs as context
8. Blog — BlogPost.astro layout, first MDX post

---

## Key Rules
- All types from src/types/index.ts only
- Cursor pagination — never offset
- services field is JSON TEXT — always JSON.parse()
- Chatbot has NO D1 access
- Static pages need: export const prerender = true
- Never hand-write Env — run: npm run cf-typegen
- Images always via src/lib/r2.ts helpers

---

## Satellite Network (Phase 2)
15 curated lists on separate domains share this D1 via /api/curated/[slug].
20-page write-ups per list. Build after main site re-launch.

---

## Start Next Session With
Read CLAUDE.md first. Then build the homepage hero section.
