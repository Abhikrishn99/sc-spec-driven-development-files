# MVP · Plan

Numbered task groups, each independently landable with a working repo at the end. Groups follow the roadmap's vertical-slice discipline: schema → data access → route → UI → dashboard tile per sub-area. The branch does not merge until the final happy-path E2E passes end-to-end.

## 1. Dependency & scaffolding bump

1.1. Add `zod` to `dependencies`. No other new deps this phase.
1.2. Add a `src/validation/` folder for shared Zod primitives (empty for now; populated by sub-phases).
1.3. Introduce a `drizzle` runner fast-path: `scripts/seed.ts` already exists; we'll extend it in group 7.

## 2. Agents

2.1. `agents` table in `src/db/schema.ts`: `id`, `name` text not null, `model` text not null, `intake_notes` text, `created_at` integer timestamp not null.
2.2. Generate migration `0001_agents.sql` by hand (matching Drizzle output).
2.3. `/agents` list — server component, server-renders a `<table>` of all agents newest first; empty state uses parody-clinic voice.
2.4. `/agents/[id]` detail — shows agent fields plus a "Reported ailments" section (pending until group 3's join) and a "Report an ailment" form stub (wires up in 3.5).
2.5. `/agents/new` form — server action parses FormData via a Zod schema (`agentCreateSchema`), inserts, `redirect('/agents/' + id)`.
2.6. Dashboard tile on `/`: agent count, links to `/agents`.
2.7. Vitest data-layer test for agents insert/select against an in-memory DB.

## 3. Ailments & agent-ailments join

3.1. `ailments` and `agent_ailments` tables in schema.
3.2. Migration `0002_ailments.sql`.
3.3. `/ailments` list + `/ailments/[id]` detail (detail page shows name, description, severity badge, and later a "Recommended therapies" section).
3.4. `/ailments/new` server-action form.
3.5. On `/agents/[id]`, implement the "Report an ailment" form (`ailment_id` select, submits a server action that inserts into `agent_ailments`).
3.6. Dashboard tile: ailment count.
3.7. Vitest: ailments insert/select; `agent_ailments` link insert and query (ailments by agent).

## 4. Therapies & ailment-therapies join

4.1. `therapies` and `ailment_therapies` tables; migration `0003_therapies.sql`.
4.2. `/therapies` list + `/therapies/[id]` detail.
4.3. `/therapies/new` — server action; multi-select field for ailments to associate (checkboxes submitted as repeated `ailment_id` fields).
4.4. `/ailments/[id]` — fill in the "Recommended therapies" section from the join.
4.5. Dashboard tile: therapy count.
4.6. Vitest: therapies insert/select; `ailment_therapies` link insert and query (therapies by ailment).

## 5. Appointments

5.1. `appointments` table; migration `0004_appointments.sql`.
5.2. `/appointments/new` booking form — three fields: agent (`select`), therapy (`select`), `scheduled_at` (native `datetime-local`). Zod schema (`appointmentCreateSchema`) enforces foreign-key existence and that `scheduled_at` is in the future.
5.3. `/appointments` list — Today / Upcoming / Past tabs implemented as URL search params (`?when=today|upcoming|past`); default is Today.
5.4. Dashboard tiles: next appointment (one tile), appointments today (another tile).
5.5. Vitest: appointments insert/select; tab-query helpers (today/upcoming/past).

## 6. Dashboard polish & empty states

6.1. `/` layout: existing clinic info + migrations panel stays at top; new "At a glance" grid of five tiles sits below (Agents, Ailments, Therapies, Next appointment, Today's appointments). One tile per server component in `app/components/tiles/`.
6.2. Responsive tile grid: single column on phone, 2 across at `sm:`, 5 across at `lg:`.
6.3. Empty states for every tile and every list page use the parody-clinic voice (examples in `requirements.md` · Tone).
6.4. Tailwind-only styling; orange `border-t` between tile header and value stays consistent with existing brand usage.

## 7. Seed data for "a fresh clone looks alive"

7.1. Extend `src/db/seeder.ts` with a `seedFixture()` that inserts (idempotently):
  - 3 agents (varied `model` values).
  - 5 ailments with distinct severities.
  - 4 therapies, each linked to 1–2 ailments.
  - 2 appointments: one today, one next week.
  - Several `agent_ailments` links.
7.2. `scripts/seed.ts` calls `seedClinic()` then `seedFixture()`.
7.3. Add a Vitest spec that seeds a fresh in-memory DB and asserts the counts.

## 8. Happy-path E2E

8.1. `e2e/happy-path.spec.ts` — Playwright script: starts on `/`, clicks through "New agent" (fills form), reports an ailment from the agent detail page, books an appointment from the booking form, lands back on `/` and asserts all three counts incremented and the new appointment appears in the "Today" or "Upcoming" tile.
8.2. Uses a dedicated DB file at `data/agentclinic-e2e.db` via `AGENTCLINIC_DB` env var so the dev-server DB stays stable; Playwright `globalSetup` deletes and re-migrates/seeds it per run.

## 9. Demo pass

9.1. `docs/demo-script.md` — 60-second booth walkthrough referencing the happy path.
9.2. `README.md` — add 2 screenshots (`/` with tiles filled, `/appointments/new` booking form) and a link to the demo script.

## 10. Validation & merge

10.1. `npm run validate` must pass (typecheck + lint + all Vitest suites — schema, data-layer, agents, ailments, therapies, appointments, seed).
10.2. `npm run e2e` must pass (home smoke + happy-path).
10.3. Refresh `CHANGELOG.md` via the changelog skill before merge.
10.4. Mark Phase 1 and Phase 2 complete in `specs/roadmap.md`; keep this MVP spec dir as the historical record of what shipped.
