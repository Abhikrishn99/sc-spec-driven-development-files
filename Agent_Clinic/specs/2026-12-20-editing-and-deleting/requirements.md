# Requirements — Editing & deleting

The MVP shipped as append-only. The first thing a visitor at the booth asks is "what if I made a typo?" This phase answers that question for every entity in scope: **edit**, **soft-delete**, and (for appointments) **advance through the lifecycle**. It also promotes `appointments/[id]` from a nav target to a real detail page, which the MVP skipped.

## Scope

**In-scope**

| Area | What lands |
|------|------------|
| Schema | `deleted_at` nullable timestamp on `agents`, `ailments`, `therapies`. Nothing added to join tables. |
| Edit routes | `/agents/[id]/edit`, `/ailments/[id]/edit`, `/therapies/[id]/edit` — form prefilled with current row. |
| Delete | A single "Retire from the clinic" button on each detail page. Sets `deleted_at = now()`, redirects to the list with a flash message. Soft-delete only. |
| Restore | `/<entity>?deleted=1` toggles a view that shows retired records. Each shows a "Reinstate" button that clears `deleted_at`. |
| Appointments lifecycle | New `/appointments/[id]` detail page. Two buttons: **Mark completed**, **Mark cancelled**. Status transitions are append-only (completed/cancelled is terminal — no "unmark"). |
| List filters | Every list excludes soft-deleted rows by default. Dropdowns/selects in forms (e.g. "Pick an agent") also exclude them. |
| Dashboard | Tiles use "live" counts (exclude soft-deleted). No new tiles. |
| Tests | Vitest: new tests for soft-delete filter behavior and the edit-schema shape. Playwright: extend the happy-path to edit then delete then restore the Phantom agent. |
| Docs | README "What you should see" adds the edit/delete walkthrough; `docs/demo-script.md` gets one new section. |

**Out of scope**

- **Hard delete.** No path removes rows from the DB; `rm -rf data/` remains the only reset.
- **Cascading soft-delete.** Deleting an ailment does not retire the agents who reported it; the join row survives but UI filters hide the ailment where it appears.
- **Audit log.** We record `deleted_at` on the row and that's it — no separate `deletions` table, no who-did-it (there's still no auth).
- **Appointment reschedule.** Changing `scheduledAt` on an existing appointment. Cancelled appointments are re-booked by scheduling a new one.
- **Editing join rows.** `agent_ailments` and `ailment_therapies` can't be edited; a wrongly-reported ailment is re-reported on the agent's record after soft-deleting nothing — it just stays.

## Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Delete strategy | Soft-delete via `deleted_at` nullable timestamp | Keeps history intact (joins remain valid), gives us Reinstate for free, matches "the clinic keeps records" voice. |
| Edit validation | Reuse `src/validation/<entity>.ts` schemas unchanged | Edit is create's shape minus the auto fields. No new schemas. |
| Form pattern | Same as MVP — server actions + redirect with searchParams, no `use client` | Spec convention from `tech-stack.md`; no reason to deviate. |
| Join cleanup on delete | Leave join rows intact; filter in queries | Fewer edge cases than cascade; matches our append-only heritage. |
| Appointment transitions | One-way to completed or cancelled; no transition back | Keeps the lifecycle a chart, not a loop. |
| New dependencies | None | Everything exists in the MVP stack. |

## Context

**Stack pointers**

- Soft-delete column pattern: see Drizzle docs for `.default(null)` nullable timestamps. Example in `src/db/schema.ts` to live alongside `createdAt`.
- Query filters: every `.from(agents)` call that feeds a list or a form select needs `where(isNull(agents.deletedAt))`. Factor that into a tiny helper if the duplication hurts — but only after the first implementation.
- Confirmation: no client-side JavaScript. The "Retire" button submits a form directly; the server action is the point of commitment.

**Patterns to follow**

- `app/<entity>/new/page.tsx` and `actions.ts` — model the edit route after them. Same form layout, same no-JS error flow.
- `src/lib/form-state.ts` — reuse `buildFormErrorQuery` / `readFormState`; do not fork.
- `app/components/tiles.tsx` — update queries to filter deleted; keep the component surface stable.
- `app/components/layout.css` — if a new header nav link is needed for "Retired", add it with the same `.site-nav` styles.

**Voice — new user-facing strings (every one deadpan)**

- Delete button: *"Retire from the clinic"*
- Confirmation on list: *"Retired. On the shelf if you need them again."*
- Restore button: *"Reinstate"*
- Reinstate confirmation: *"Welcome back."*
- Appointment "Mark completed": confirmation reads *"Noted. The clinic saw them."*
- Appointment "Mark cancelled": confirmation reads *"Taken off the books."*
- Retired-view header: *"The shelf"* (not "Trash", not "Archive")
- Empty retired view: *"Nothing retired. Everyone is in care."*

**Responsive & brand**

- No regressions at 360px. Edit forms share the `max-w-xl` container the New forms use.
- Delete/Reinstate buttons use the same orange-outlined button style as "File a new agent" — no new red destructive-looking buttons. The confirmation copy carries the gravity, not the color.

## Open questions

- Should the retired view be `/agents?deleted=1` (reuse the list route) or `/agents/retired` (dedicated)? Current plan: query param. Revisit if the toggle feels awkward.
- Appointment reschedule stays out of scope, but if users keep booking identical appointments right after cancelling, promote it to the next phase.
