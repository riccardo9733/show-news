# show-news — Project Guidelines

This file defines the mandatory rules and workflow for developing **show-news**.

## Product Scope
- Web app showing **weekly releases of movies and TV series** across major streaming platforms (**Netflix**, **Prime Video**, **Disney+**, **Apple TV+**, **Paramount+**) and **Cinema**.
- **No authentication** for the current phase (public read-only catalog & weekly schedule).

## Mandatory Tech Stack
- **Frontend**: React 19 + TypeScript + Vite
- **Routing**: TanStack Router (`@tanstack/react-router`)
- **Data Fetching / Caching**: TanStack Query (`@tanstack/react-query`)
- **Design System**: Astryx by Meta (`@astryxdesign/cli` — <https://astryx.atmeta.com/docs/cli>). Query component specs/tokens via the Astryx CLI before building UI components instead of guessing APIs.
- **Hosting & Backend**: **Cloudflare Pages** + **Cloudflare Pages Functions** (`/functions/api/*`).
  - **MANDATORY**: Do **NOT** create or deploy standalone Cloudflare Workers. Everything must run as a Cloudflare Pages project with Pages Functions.
- **Database**: **Cloudflare D1** (SQLite) accessed via Pages D1 binding (`context.env.DB`).

## Structured Development Workflow
1. **Documentation First**:
   - Read [docs/architecture.md](docs/architecture.md) and [docs/workflow.md](docs/workflow.md) before making architectural or structural changes.
   - Check `docs/specs/` for the feature specification before implementing a ticket.
   - Record significant technical decisions in `docs/adr/`.
2. **Ticket Management (Todoist via `td` CLI)**:
   - Project: `show-news`
   - Sections: `Backlog` → `Ready` → `In Progress` → `Review` → `Done`
   - Before starting work, inspect open tickets in `show-news` (`td task list --project "show-news" --json`) and move the active ticket to `In Progress`.
   - When finished, verify build/typecheck, update `docs/` if behavior/schema changed, and move/complete the ticket in Todoist.
3. **Code Quality**:
   - Keep TypeScript strict; avoid `any`.
   - Use prepared statements with `.bind(...)` for all D1 queries.
   - Keep UI accessible and consistent with Astryx tokens/components.

<!-- ASTRYX:START -->
@./AGENTS.md
<!-- ASTRYX:END -->
