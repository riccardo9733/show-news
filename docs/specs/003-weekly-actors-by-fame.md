# Spec 003: Weekly Famous Actors View

## Goal
Allow users to browse a selected week's releases by **actor fame** (starting from the most famous actors), so that even when a movie or TV series title is unfamiliar, users can immediately spot recognizable actors (e.g. Tom Holland, Zendaya, Rebecca Ferguson) and open the corresponding release details.

## User Stories
- As a user, I can switch between the default **Per giorno** (daily schedule) view and an **Attori famosi** (famous actors) view for the selected week.
- Actors are deduplicated across all visible releases of the week and ordered from most famous to least famous.
- For each actor, I see their photo (or initials), name, and the week's title(s) they appear in—along with their character, platform badge, and release date.
- Clicking a title appearance opens the existing `ReleaseDetailDrawer` for that release.
- Active platform, media type (`Tutti` / `Film` / `Serie TV`), and search filters apply to the actors view as well.

## Technical Design

### 1. Data & TMDB Sync (`functions/lib/tmdbSync.ts`, `functions/api/releases.ts`)
- Capture `id` (`tmdbId`), `popularity`, and `order` from TMDB's `credits.cast` items (up to 10 cast members per title) and store them in the existing `titles.cast_members` JSON column. No D1 schema migration is required.
- Pass `tmdbId`, `popularity`, and `order` through `parseCast` in `functions/api/releases.ts` and `CastMember` in `src/types/releases.ts`.
- Add representative `popularity` and `order` values to `db/seed.sql` for local development without TMDB credentials.

### 2. Aggregation & Sorting (`src/lib/actors.ts`)
- `aggregateWeeklyActors(releases: ReleaseItem[])`:
  - Groups cast appearances by `tmdbId` (when present) or normalized lowercase `name`.
  - Tracks the actor's highest `popularity` score, `profileUrl`, and all `(release, character, billingOrder)` appearances.
  - Sorts descending by `popularity` when available; falls back to a deterministic heuristic (billing order + appearance count + title `voteAverage`) for legacy/unscored cast entries.

### 3. UI (`src/components/WeeklyActorsView.tsx`, `src/routes/index.tsx`)
- Add a `view?: 'schedule' | 'actors'` URL search parameter in `src/routes/index.tsx` with a `SegmentedControl` toggle (`Per giorno` / `Attori famosi`).
- Render `WeeklyActorsView` using Astryx `Grid`, `Card`, `Avatar`, `ClickableCard` / `Button`, `Token`, `Badge`, `Heading`, and `Text` (zero raw `<div>`/`<span>`).
