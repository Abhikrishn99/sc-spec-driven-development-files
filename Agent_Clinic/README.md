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

That is the one command. On first boot `predev` runs `db:migrate` and `db:seed`, creating `./data/agentclinic.db` with the schema and a small fixture (3 agents, 5 ailments, 4 therapies, 2 appointments). The clinic then opens on <http://localhost:3000>.

No network calls are needed after `npm install` — the clinic is offline-first by design, so it works at a conference booth.

## What you should see

Open <http://localhost:3000>:

- Heading: **AgentClinic**
- Subheading: *Where agents go for relief from their humans.*
- A dashboard grid: **Agents**, **Ailments**, **Therapies**, **Today**, **Next appointment** — each tile a link into its section.
- A nav bar at the top with **Agents**, **Ailments**, **Therapies**, **Appointments**.

Click around:

- **Agents** → the waiting room (patients on file, newest first). Each name opens a patient record showing intake notes and reported ailments.
- **Ailments** → the intake binder, alphabetized, with severity badges. Each entry shows which therapies the clinic recommends.
- **Therapies** → the service catalog with duration and which ailments it addresses.
- **Appointments** → the front desk with Today / Upcoming / Past tabs.

Every list has a "File / Add / Schedule" button that opens a form. Forms work **without JavaScript** — submit normally, error messages echo back in the URL, previously entered values are rebuilt from those params.

Every detail page (agents, ailments, therapies) also has an **Edit this record** link and a **Retire from the clinic** button. Retired records go to the **shelf** at `/<section>?deleted=1`; from there a single **Reinstate** puts them back. Appointment detail pages let you **Mark completed** or **Mark cancelled** — both terminal; the clinic doesn't un-complete or un-cancel, it books a new one.

Stop the server, delete `data/agentclinic.db`, and `npm run dev` again — the fixture rebuilds the same way. Migrations, seed, and fixture are idempotent.

For a guided walkthrough the clinic gives to visitors, see `docs/demo-script.md`.

## Scripts

| Script | What it does |
|--------|---------------|
| `npm run dev` | Migrate, seed, then start Next.js on port 3000. |
| `npm run build` / `npm run start` | Production build / server. |
| `npm run lint` | Next.js default ESLint ruleset. |
| `npm run typecheck` | `tsc --noEmit` on the whole project in strict mode. |
| `npm run db:generate` | Regenerate the SQL migration from `src/db/schema.ts` using `drizzle-kit`. |
| `npm run db:migrate` | Apply any new SQL files in `migrations/` and record them in `__migrations`. |
| `npm run db:seed` | Idempotent — inserts the clinic row and the fixture if either is missing. |
| `npm test` | Vitest (schema, migrator, seeder, Zod validation). |
| `npm run validate` | typecheck → lint → test, in one go. |
| `npm run e2e` | Playwright happy-path (file an agent, book an appointment, see it on the calendar). |

## Current phase

**Phase 3 — Editing & deleting.** Edit any record. Retire anyone to the shelf. Reinstate from there. Appointments advance scheduled → completed or cancelled (terminal, not a loop). Soft-delete only — nothing ever leaves the database; `rm -rf data/` remains the one hard reset. See `specs/roadmap.md`.
