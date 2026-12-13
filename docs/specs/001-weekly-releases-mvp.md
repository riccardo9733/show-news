# Spec 001: Weekly Releases MVP

## Goal
Allow users to browse movies and TV series releasing in a given week across **Netflix**, **Prime Video**, **Disney+**, **Apple TV+**, **Paramount+**, and **Cinema**, with no authentication required.

## Core User Stories
1. **Weekly View**: As a visitor, I open the home page and see all releases for the **current week** (Monday–Sunday), grouped or ordered by release date.
2. **Week Navigation**: I can switch to the **previous** or **next** week (URL-synced via TanStack Router search params, e.g. `?week=2026-W50`).
3. **Platform Filtering**: I can filter by one or more platforms (`Netflix`, `Prime Video`, `Disney+`, `Apple TV+`, `Paramount+`, `Cinema`).
4. **Media Type Filtering**: I can filter by `All`, `Movies`, or `TV Series`.
5. **Title Detail**: Clicking a release opens a detail view/drawer with synopsis, platform, release date, and season/episode info (for series).

## API Contract (Cloudflare Pages Functions + D1)
- `GET /api/releases?week=YYYY-Www&platform=...&type=all|movie|series`
  - Returns the week range (`startDate`, `endDate`) and list of releases joined with platform and title metadata.
- `GET /api/platforms`
  - Returns supported platforms and metadata.

## Non-Goals (MVP)
- User accounts, login, watchlists, or notifications.
- Automated external scraping/ingestion (seed data + D1 migrations first; ingestion pipeline in a follow-up spec).
