# Plan — Editing & deleting

Ten task groups. Each group leaves `main` in a state where `npm run validate` and `npm run e2e` still pass.

## 1. Scaffolding

1. No new dependencies. Confirm by `grep -F "zod" package.json` and `grep -F "drizzle-orm" package.json` — both already present.
2. Add `migrations/0005_soft_delete.sql`:
   - `ALTER TABLE agents ADD COLUMN deleted_at integer;`
   - `ALTER TABLE ailments ADD COLUMN deleted_at integer;`
   - `ALTER TABLE therapies ADD COLUMN deleted_at integer;`
3. Update `src/db/schema.ts`: add `deletedAt: integer("deleted_at", { mode: "timestamp" })` to `agents`, `ailments`, `therapies`.
4. Run `npm run db:migrate` against the dev DB; verify three columns present via `sqlite3 data/agentclinic.db ".schema agents"`.

## 2. Query helpers

1. Add `src/db/filters.ts` exporting `activeOnly(column)` → `isNull(column)` wrapper, documented as "the clinic's live view."
2. Update every SELECT that feeds a list, a form select, or a dashboard tile: `agents.deletedAt`, `ailments.deletedAt`, `therapies.deletedAt`. Files touched:
   - `app/agents/page.tsx`
   - `app/ailments/page.tsx`
   - `app/therapies/page.tsx`
   - `app/agents/[id]/page.tsx` (ailment select)
   - `app/therapies/new/page.tsx` (ailment checkboxes)
   - `app/appointments/new/page.tsx` (agent + therapy selects)
   - `app/components/tiles.tsx` (all four count tiles)
3. Dashboard tiles count only live rows.

## 3. Edit routes — Agents

1. `app/agents/[id]/edit/page.tsx` — mirrors `new/page.tsx`, reads the row and uses it as `defaultValue`. Error echo still via `src/lib/form-state.ts`.
2. `app/agents/[id]/edit/actions.ts` — `updateAgent(agentId, formData)`. Reuses `agentCreateSchema`; on success `redirect(`/agents/${agentId}`)`.
3. On `app/agents/[id]/page.tsx`, add an "Edit" link pointing to `edit`.

## 4. Edit routes — Ailments & Therapies

1. `app/ailments/[id]/edit/{page,actions}.tsx` — analogous. Therapy edit also lets the user update which ailments it addresses by rewriting the `ailment_therapies` join (delete-all + insert-all inside a transaction; simplest correct approach).
2. `app/therapies/[id]/edit/{page,actions}.tsx` — same pattern.
3. Detail pages gain "Edit" links.

## 5. Retire (soft-delete) + Reinstate

1. One shared action file `app/<entity>/[id]/retire-action.ts` per entity, exporting `retireAgent(id)`, `retireAilment(id)`, `retireTherapy(id)`, and the inverse `reinstateAgent(id)` etc. Each sets or clears `deleted_at`, then `redirect` to the list.
2. Detail pages render a form with a `Retire from the clinic` button if not yet deleted, or a `Reinstate` button if deleted.
3. Retired detail pages still open (useful for review); they show a muted banner: *"On the shelf."*

## 6. The shelf (retired view)

1. Each list page reads `searchParams.deleted`. Default view is live. `?deleted=1` renders the retired set with the heading *"The shelf"*.
2. Lists add a toggle link at the top: *"On the shelf (N)"* ↔ *"Back to current"*.
3. Empty state copy: *"Nothing retired. Everyone is in care."*

## 7. Appointments lifecycle

1. `app/appointments/[id]/page.tsx` (new) — detail. Shows agent, therapy, scheduled time, status, created_at.
2. `app/appointments/[id]/actions.ts` — two actions: `markCompleted(id)`, `markCancelled(id)`. Each only runs if `status === "scheduled"`. Terminal states are terminal.
3. Appointments list items link into the new detail page.

## 8. Tests — Vitest

1. `tests/soft-delete.test.ts` — against a fresh in-memory DB (reuse the migrator + seeder pattern from `seed-fixture.test.ts`):
   - After retiring an agent, selects filtered by `activeOnly` do not return them.
   - `?deleted=1` equivalent (raw SQL `WHERE deleted_at IS NOT NULL`) returns exactly that row.
   - Reinstating sets `deleted_at` back to `NULL`.
2. `tests/edit-validation.test.ts` — confirms `agentCreateSchema.safeParse()` on well-formed edit payloads succeeds and still trims whitespace (edit uses the same schema as create).

## 9. Tests — Playwright

1. Extend `e2e/happy-path.spec.ts` or add `e2e/edit-and-retire.spec.ts`:
   - File a `Phantom-{ts}` agent (as today).
   - Edit their model from `test-ish` to `test-ish-v2`; land back on detail; assert the new model shows.
   - Retire the agent from the detail page. Assert the agent no longer appears in `/agents` and does appear in `/agents?deleted=1`.
   - Reinstate. Assert they show up in `/agents` again.
2. Assert the appointment the earlier happy-path created still appears (it should — appointment linking survives agent soft-delete, since lists filter but joins don't cascade).

## 9b. (If 9 overflows) Split the Playwright coverage

Keep the original `e2e/happy-path.spec.ts` untouched; put the new flow in its own file so the two can run independently. Only do this if the single-file version becomes hard to read.

## 10. Docs, validate, merge

1. Update `README.md` "What you should see" with one paragraph on editing / retiring / the shelf / appointment lifecycle.
2. Add a Section 9 to `docs/demo-script.md`: "Fix a typo, retire the fixture, reinstate one."
3. Mark Phase 3 complete on `specs/roadmap.md`.
4. Run `npm run validate && npm run e2e`.
5. Run `node .claude/skills/changelog/scripts/changelog.mjs`, polish the three new bullets.
6. `git checkout main && git merge --no-ff phase-3-editing-and-deleting && git branch -d phase-3-editing-and-deleting`.
