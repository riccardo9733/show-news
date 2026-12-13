# ADR 002 — TMDB Italian Metadata Ingestion & Rich Title Schema

## Status
Accepted

## Context
The MVP (`001-weekly-releases-mvp`) used minimal `titles` columns (`synopsis`, `poster_url`, `genres`) and static local SVG seed data. Users need rich metadata (poster/backdrop photos, extended synopsis, cast, director, runtime, rating, trailer) and real Italian (`IT`) cinema and streaming release schedules.

## Decision
1. **Extend D1 `titles` table** via `db/migrations/0002_rich_metadata.sql` to store structured metadata (`extended_synopsis`, `backdrop_url`, `cast_members` JSON, `director`, `runtime_minutes`, `release_year`, `vote_average`, `trailer_url`, `tmdb_id`).
2. **Ingest via Cloudflare Pages Function** (`POST /api/sync-tmdb`) rather than a standalone Cloudflare Worker, respecting the Pages-only hosting constraint.
3. **Target Italian (`IT`) catalog explicitly**: query TMDB with `language=it-IT`, `region=IT` (with theatrical release types `3|2` for Cinema), and `watch_region=IT` with Italian provider IDs for Netflix (`8`), Prime Video (`119`), Disney+ (`337`), Apple TV+ (`350`), and Paramount+ (`531`).
4. **Keep D1 as the read cache**: `GET /api/releases` always reads from D1 so public page loads remain fast and resilient even without live TMDB calls.

## Consequences
- Production/local sync requires setting `TMDB_ACCESS_TOKEN` or `TMDB_API_KEY` in Cloudflare Pages environment variables (`.dev.vars` locally).
- Without TMDB credentials, the app still works with enriched local seed data and returns an actionable `503` message when sync is triggered.
