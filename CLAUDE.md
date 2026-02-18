# CLAUDE.md — Oregon SMB Directory v2

## Project Identity

**Site:** oregonsmbdirectory.com  
**Owner:** Mike Schlottig, LEVERAGEAI LLC — Grants Pass, Oregon  
**Purpose:** Comprehensive Oregon local business directory — I-5 corridor and Southern Oregon  
**Status:** Active rebuild — v2 fresh start  
**Project root:** `astro-directory-website/`

---

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Astro 5 (hybrid: static + SSR) |
| Adapter | `@astrojs/cloudflare` |
| Hosting | Cloudflare Workers + Static Assets |
| Database | Cloudflare D1 — `oregon-smb-directory` |
| Image storage | Cloudflare R2 — `oregon-website-images` |
| Chatbot | Cloudflare Agents SDK (Durable Object) |
| Interactive UI | React Islands (`client:load` / `client:idle`) |
| Styling | Tailwind CSS |
| Blog | Astro Content Collections (MDX) |

---

## Cloudflare Resources

| Resource | Name | ID |
|----------|------|----|
| D1 Database | `oregon-smb-directory` | `7fc369ad-7c69-4a2d-b5e0-825535c6a094` |
| R2 Bucket | `oregon-website-images` | WNAM region |
| R2 Public domain | `images.oregonsmbdirectory.com` | live |
| Account ID | — | `a5335954d3ced04c5f63a35b0454c266` |

---

## Database — Live Data

**2,427 total listings. Schema FROZEN.**

### Tables
- `businesses` — all listings
- `blog_posts` — optional CMS mirror (MDX files are primary)
- `curated_lists` — satellite site editorial layer (created 2026-02-17)

### Cities
| City | Listings |
|------|---------|
| Medford | 653 |
| Portland | 494 |
| Grants Pass | 407 |
| Eugene | 320 |
| Salem | 284 |
| Roseburg | 248 |

### Industries
| Slug | Label | Count |
|------|-------|-------|
| `general-contractors` | General Contractors | 686 |
| `real-estate` | Real Estate Agents | 590 |
| `legal-services` | Law Firms | 407 |
| `plumbers` | Plumbers | 266 |
| `roofers` | Roofers | 245 |
| `electricians` | Electricians | 227 |

---

## Routing Model

```
STATIC (export const prerender = true):
  /                         Homepage
  /blog                     Blog index
  /blog/[slug]              Blog post (MDX)
  /[city]                   City landing page

SSR ON-DEMAND (Worker → D1):
  /[city]/[industry]        Listings page (cursor pagination)
  /business/[id]            Business detail

API (Worker → D1, returns JSON):
  GET /api/listings          ?city=&industry=&cursor=&limit=
  GET /api/search            ?q=
  GET /api/business/[id]
  GET /api/curated/[slug]    for satellite sites
```

---

## Key Architecture Rules

1. **All types import from `src/types/index.ts`** — never hardcode values
2. **D1 via binding only** — never REST API from inside a Worker
3. **Chatbot has NO D1 access** — general assistant, reads R2 research docs
4. **`services` field is JSON TEXT** — always `JSON.parse(business.services)`
5. **Cursor pagination** — use `id` as cursor, never offset
6. **Images from R2 only** — base: `https://images.oregonsmbdirectory.com`
7. **`npm run cf-typegen` regenerates Env** — never hand-write it
8. **No floating promises** — await, return, or `ctx.waitUntil()`
9. **No module-level mutable state** — Worker requests are concurrent
10. **Static pages declare `export const prerender = true`**

---

## Project Structure

```
astro-directory-website/
├── src/
│   ├── types/              ← Single import point: index.ts
│   │   ├── index.ts
│   │   ├── domain.ts       ← Business, BlogPost, CuratedBusiness, enums
│   │   ├── api.ts          ← All endpoint request/response shapes
│   │   └── config.ts       ← Env, R2 URLs, constants
│   ├── lib/
│   │   ├── db.ts           ← All D1 queries (getListings, searchBusinesses, etc.)
│   │   └── r2.ts           ← R2 URL helpers
│   ├── pages/
│   │   ├── index.astro     ← static
│   │   ├── blog/
│   │   │   ├── index.astro ← static
│   │   │   └── [slug].astro← static (MDX)
│   │   ├── [city]/
│   │   │   ├── index.astro ← static
│   │   │   └── [industry].astro ← SSR
│   │   ├── business/
│   │   │   └── [id].astro  ← SSR
│   │   └── api/
│   │       ├── listings.ts
│   │       ├── search.ts
│   │       ├── business/[id].ts
│   │       └── curated/[slug].ts
│   ├── components/
│   │   ├── islands/        ← React (interactive)
│   │   │   ├── SearchBar.tsx
│   │   │   ├── ListingsGrid.tsx
│   │   │   └── ChatBot.tsx
│   │   └── ui/             ← Astro (static HTML)
│   │       ├── BusinessCard.astro
│   │       ├── HeroSection.astro
│   │       └── CityGrid.astro
│   ├── layouts/
│   │   ├── Base.astro
│   │   └── BlogPost.astro
│   └── content/
│       └── blog/           ← MDX posts
├── agents/
│   └── ChatAgent.ts        ← Durable Object
├── wrangler.jsonc           ← D1 + R2 + DO bindings wired
├── astro.config.mjs
└── CLAUDE.md               ← this file
```

---

## Satellite Network

15 specialty curated lists on separate domains link into main directory.

- Curated data in `curated_lists` table — FK into `businesses`
- Satellite queries `/api/curated/[slug]`
- Business data never duplicated — always from `businesses`
- Editorial `notes` + `rank` are satellite-specific
- Each satellite links to `/business/[id]` on oregonsmbdirectory.com
- 20-page write-ups per list hosted on satellite domain
- Phase 2 after main directory re-launch

---

## What NOT To Do

- Do not connect chatbot to D1
- Do not use Pages — use Workers
- Do not use offset pagination
- Do not hardcode city/industry values — they're in `src/types/`
- Do not alter the D1 schema
- Do not hand-write the `Env` interface — run `npm run cf-typegen`
- Do not import types from anywhere except `src/types/index.ts`
