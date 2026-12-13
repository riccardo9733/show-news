# Architecture — show-news

## 1. Overview
**show-news** is a web application displaying weekly movie and TV series releases across major streaming platforms (Netflix, Prime Video, Disney+, Apple TV+, Paramount+, HBO Max) and cinemas.

## 2. Tech Stack (Mandatory)
| Layer | Choice | Notes |
| :--- | :--- | :--- |
| UI Framework | React 19 + TypeScript | Built with Vite |
| Routing | TanStack Router | Type-safe file-based or code-based routes |
| Server State | TanStack Query | Caching, week switching, platform filters |
| Design System | Astryx (Meta) | `@astryxdesign/cli`, StyleX-based, accessible components |
| Hosting | Cloudflare Pages | Static SPA + Pages Functions |
| API Layer | Cloudflare Pages Functions | `/functions/api/*` (NO standalone Workers) |
| Database | Cloudflare D1 | SQLite via `DB` binding (`context.env.DB`) |
| Auth | None (MVP) | Public read-only experience |

## 3. Hosting & Database Constraints
- The project **must** be deployed on **Cloudflare Pages** (not standalone Cloudflare Workers).
- Backend endpoints live in `functions/api/` and are automatically served by Cloudflare Pages.
- Cloudflare D1 is bound as `DB` in `wrangler.toml` / Cloudflare Pages Settings (`[[d1_databases]]`) and queried via `context.env.DB.prepare(...).bind(...).all()`.
- Local development uses `wrangler pages dev` with `--d1 DB=... --persist`.

## 4. High-Level Directory Layout (Target)
```text
show-news/
├── GEMINI.md               # Agent rules & workflow
├── docs/
│   ├── architecture.md     # This document
│   ├── workflow.md         # Ticket & development lifecycle
│   ├── specs/              # Feature specifications
│   └── adr/                # Architecture Decision Records
├── functions/
│   └── api/                # Cloudflare Pages Functions (D1 queries)
├── db/
│   ├── migrations/         # D1 SQL schema migrations
│   └── seed.sql            # Sample weekly releases for local dev
├── src/
│   ├── routes/             # TanStack Router routes
│   ├── components/         # UI components (Astryx-based)
│   ├── api/                # Typed fetchers + TanStack Query hooks
│   └── types/              # Shared TypeScript types
├── package.json
└── wrangler.toml           # Cloudflare Pages + D1 binding config
```

## 5. Core Domain Model
- **`platforms`**: `id`, `slug` (`netflix`, `prime`, `disney`, `appletv`, `paramount`, `hbomax`, `cinema`), `name`, `type` (`streaming` | `cinema`), `color`
- **`titles`**: `id`, `tmdb_id`, `title`, `original_title`, `tagline`, `media_type` (`movie` | `series`), `synopsis`, `extended_synopsis`, `poster_url`, `backdrop_url`, `genres` (JSON), `cast_members` (JSON), `director`, `runtime_minutes`, `release_year`, `vote_average`, `trailer_url`, `created_at`
- **`releases`**: `id`, `title_id`, `platform_id`, `release_date` (`YYYY-MM-DD`), `season_number` (nullable), `episode_info` (nullable), `region` (default `IT`), `notes`

## 6. Data Ingestion
- **`POST /api/sync-tmdb?week=YYYY-Www`**: Fetches Italian cinema (`region=IT`, `with_release_type=2|3`) and Italian streaming (`watch_region=IT`) releases + `it-IT` credits/videos from TMDB and upserts into D1. Requires `TMDB_ACCESS_TOKEN` or `TMDB_API_KEY`.
- **Region selector**: Default `IT` (multi-region support planned).
