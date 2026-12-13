# Development Workflow

This document defines how tickets, specifications, and code changes flow from idea to production in **show-news**.

## 1. Todoist Board (`show-news`)
Tickets are managed in the **`show-news`** project on Todoist via the `td` CLI.

### Sections (Columns)
1. **Backlog** — Ideas, future enhancements, unrefined tasks.
2. **Ready** — Refined tickets with clear acceptance criteria and a linked spec (if needed).
3. **In Progress** — Currently being implemented (keep at most 1–2 active).
4. **Review** — Implemented locally; awaiting build/test verification and user review.
5. **Done** — Verified, documented, and completed.

### Labels
- `setup` — Tooling, project scaffolding, CI/CD, Cloudflare config
- `db` — D1 schema, migrations, seed data
- `api` — Cloudflare Pages Functions endpoints
- `ui` — Astryx setup, components, layouts, responsive design
- `feat` — End-to-end product feature
- `bug` — Bug fix
- `docs` — Documentation, specs, ADRs

## 2. Ticket Lifecycle
1. **Pick or Create Ticket**:
   - List tasks: `td task list --project "show-news" --json`
   - Move to `In Progress` when starting.
2. **Check / Write Spec**:
   - Small fixes can live in the Todoist task description.
   - Multi-step features must have a `.md` spec in `docs/specs/` (e.g. `docs/specs/001-weekly-releases-mvp.md`) referenced in the Todoist task description.
3. **Implement & Verify**:
   - Follow [GEMINI.md](../GEMINI.md) and [architecture.md](architecture.md).
   - Run typecheck (`tsc --noEmit`), build (`npm run build`), and local Pages/D1 check when applicable.
4. **Update Docs & Close**:
   - Update `docs/` if schema, routes, or architecture changed.
   - Move ticket to `Done` or complete it (`td task complete <id>`).

## 3. Useful `td` CLI Commands
```powershell
# List all tasks in show-news
td task list --project "show-news" --json

# Add a structured task
td task add --content "Setup Vite + React 19 + TanStack" --project "show-news" --section "Backlog" --labels "setup"

# Move task to another section
td task update <task-id> --section "In Progress"

# Complete a task
td task complete <task-id>
```
