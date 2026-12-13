# ADR 001: React 19 + TanStack + Astryx + Cloudflare Pages & D1

- **Status**: Accepted
- **Date**: 2026-12-13

## Context
We are building **show-news**, a weekly movie and TV series release tracker across major streaming platforms and cinemas, with no authentication in the initial phase.

## Decision
1. **Frontend**: React 19 + TypeScript + Vite, with **TanStack Router** for type-safe routing/search params and **TanStack Query** for data fetching and caching.
2. **Design System**: **Astryx** by Meta (`@astryxdesign/cli`) for accessible, themeable UI components and agent-readable specs.
3. **Hosting & Backend**: **Cloudflare Pages** with **Cloudflare Pages Functions** (`/functions/api/*`). Standalone Cloudflare Workers are explicitly excluded.
4. **Database**: **Cloudflare D1** accessed via Pages D1 binding (`DB`).

## Consequences
- Single deployment target on Cloudflare Pages (static assets + serverless API functions + D1 binding).
- Local development requires Wrangler (`wrangler pages dev`) with local D1 persistence.
- No auth complexity in MVP; public read endpoints can be cached cleanly.
