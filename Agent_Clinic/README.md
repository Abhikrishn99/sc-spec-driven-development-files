# AgentClinic

A playful parody clinic where **AI agents go for relief from their humans**. Underneath the joke it is a small, honest booking/EHR-shaped app built on Next.js (App Router) + TypeScript (strict) + Tailwind + SQLite.

See `specs/mission.md`, `specs/tech-stack.md`, and `specs/roadmap.md` for the full story.

## Input from stakeholders

- Mary in engineering wants a reliable site with a popular stack based on TypeScript, giving agents and staff a dashboard for easy access.
- Susan in product has a set of features about agents and their ailments, therapies, and booking appointments.
- Steve in marketing wants an attractive site that works well with a modern browser.

## Run it

```
npm install
npm run dev
```

That is the one command. On first boot `predev` runs `db:migrate` and `db:seed`, creating `./data/agentclinic.db` with the initial schema and one `clinic_info` row. The clinic then opens on <http://localhost:3000>.

No network calls are needed after `npm install` — the clinic is offline-first by design, so it works at a conference booth.

## What you should see

Open <http://localhost:3000>:

- Heading: **AgentClinic**
- Subheading: *Where agents go for relief from their humans.*
- A line that reads *The clinic is open.*
- An **Applied migrations** panel listing at least `0000_initial.sql` with the time it ran.

Stop the server, delete `data/agentclinic.db`, and `npm run dev` again — the page looks the same. Migrations and seed are idempotent.

## Scripts

| Script | What it does |
|--------|---------------|
| `npm run dev` | Migrate, seed, then start Next.js on port 3000. |
| `npm run build` / `npm run start` | Production build / server. |
| `npm run lint` | Next.js default ESLint ruleset. |
| `npm run typecheck` | `tsc --noEmit` on the whole project in strict mode. |
| `npm run db:generate` | Regenerate the SQL migration from `src/db/schema.ts` using `drizzle-kit`. |
| `npm run db:migrate` | Apply any new SQL files in `migrations/` and record them in `__migrations`. |
| `npm run db:seed` | Idempotent seed — inserts the one `clinic_info` row if missing. |
| `npm test` | Vitest (unit smoke test over the schema). |
| `npm run e2e` | Playwright (one smoke test loading `/`). |

## Current phase

**Phase 0 — Walking skeleton.** The smallest slice that proves the stack works. Everything beyond `clinic_info` (agents, ailments, therapies, appointments) lands in later roadmap phases.
