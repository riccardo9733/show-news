# Spec 002 — Rich Card Metadata & Italian TMDB Sync

## Goal
1. Enrich every title card and the detail drawer with full metadata: real poster/backdrop images, extended synopsis, cast, director/creator, runtime, release year, rating, and trailer link.
2. Support real **Italian (`IT`)** cinema and streaming weekly releases via TMDB API (`language=it-IT`, `region=IT`, `watch_region=IT`).

## D1 Schema Changes (`db/migrations/0002_rich_metadata.sql`)
Add to `titles`:
- `original_title TEXT`
- `tagline TEXT`
- `extended_synopsis TEXT NOT NULL DEFAULT ''`
- `backdrop_url TEXT`
- `cast_members TEXT NOT NULL DEFAULT '[]'` — JSON array of `{ name, character, profileUrl }`
- `director TEXT`
- `runtime_minutes INTEGER`
- `release_year INTEGER`
- `vote_average REAL`
- `trailer_url TEXT`
- `tmdb_id INTEGER`
- Unique index `idx_titles_tmdb_media` on `(tmdb_id, media_type)` where `tmdb_id IS NOT NULL`.

## Backend API (`functions/api/`)
1. `GET /api/releases`:
   - Return all new `titles` metadata fields in `title` object (`originalTitle`, `tagline`, `extendedSynopsis`, `backdropUrl`, `cast`, `director`, `runtimeMinutes`, `releaseYear`, `voteAverage`, `trailerUrl`, `tmdbId`).
2. `POST /api/sync-tmdb?week=YYYY-Www`:
   - Requires `TMDB_ACCESS_TOKEN` or `TMDB_API_KEY` in Cloudflare Pages `Env`.
   - Fetches Italian cinema releases (`discover/movie` with `region=IT`, `with_release_type=3|2`) and Italian streaming releases (`discover/movie` and `discover/tv` with `watch_region=IT` and `with_watch_providers` for Netflix `8`, Prime Video `119`, Disney+ `337`, Apple TV+ `350`, Paramount+ `531`) within the target ISO week.
   - Fetches detailed credits/videos in `it-IT` and upserts `titles` and `releases` (`region='IT'`) using D1 prepared statements.
   - Returns `503` with clear setup instructions if TMDB credentials are not configured.

## Frontend UI (`src/`)
- Update `src/types/releases.ts` and `src/api/releases.ts` (add `useSyncTmdbMutation`).
- Enrich `ReleaseSchedule.tsx` cards with year/rating/runtime/director/synopsis preview while keeping Astryx layout & tokens clean.
- Enrich `ReleaseDetailDrawer.tsx` with backdrop banner, extended synopsis, cast list, director, runtime, rating, and trailer link.
- Add a "Sincronizza TMDB (IT)" action in the home page header to trigger Italian sync for the active week.
