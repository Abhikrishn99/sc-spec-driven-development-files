# Validation — Editing & deleting

## Automated gate

Run from `Agent_Clinic/`:

```
npm run validate
npm run e2e
```

Both must pass. New Vitest files and what they assert:

- `tests/soft-delete.test.ts` — three cases:
  1. **Live view hides retired rows.** After `UPDATE agents SET deleted_at = ? WHERE id = ?`, a `SELECT ... WHERE deleted_at IS NULL` returns one fewer row.
  2. **Shelf view shows exactly retired rows.** `SELECT ... WHERE deleted_at IS NOT NULL` returns exactly the IDs retired.
  3. **Reinstate clears the timestamp.** After `UPDATE ... SET deleted_at = NULL`, the row re-appears in the live view and leaves the shelf.
- `tests/edit-validation.test.ts` — one case:
  1. `agentCreateSchema.safeParse({ name: "  New name  ", model: "x", intakeNotes: "" })` succeeds and `intakeNotes` normalizes to `null`. Confirms edit reuses the create schema without duplication.

Extended Playwright (one new spec, or an added `test()` in the existing file):

- Agent edit → detail shows the new `model`.
- Agent retire → gone from `/agents`, present in `/agents?deleted=1`.
- Agent reinstate → back on `/agents`.
- Previously scheduled appointment still appears in `/appointments` after the agent was retired (soft-delete does not cascade; the appointment row is intact, the list is unaffected, and the clinic keeps the history on purpose).

## Destructive-action audit (new for this phase)

Phase 3 is the first phase that changes or hides existing rows. The audit:

1. **Join tables are not touched by retire.** Open `data/agentclinic.db` after retiring an agent; the `agent_ailments` rows for that agent still exist. (Query: `SELECT COUNT(*) FROM agent_ailments WHERE agent_id = ?`.)
2. **Appointments are not touched.** Same check: `SELECT COUNT(*) FROM appointments WHERE agent_id = ?` is unchanged.
3. **No CASCADE triggers anywhere.** `grep -R "ON DELETE" migrations/` — none of the five `ON DELETE CASCADE`s reach `agents`, `ailments`, or `therapies` as the deleted side (they all live on join tables, where we don't retire). Record this explicitly in the audit so future reviewers can re-verify.
4. **Terminal states stay terminal.** The `markCompleted` / `markCancelled` actions on an already-terminal appointment are no-ops (either refuse with a message or silently redirect — pick one and document). Run both actions twice; the DB state after the second call matches the state after the first.

## Manual walkthrough (`npm run dev`)

1. Open `/agents`, click `DebugDuck 7`.
2. Click **Edit**. Change model to `gpt-ish-v2`. Submit. Detail shows the new model. Flash or the page itself confirms.
3. On the same record, click **Retire from the clinic**. Land on `/agents`; DebugDuck 7 is not there. Toggle to *"On the shelf"* — they are. Click back in; the banner reads *"On the shelf."*
4. Click **Reinstate**. Land on `/agents`; DebugDuck 7 is back.
5. Open `/appointments`. Click the one for DebugDuck 7. Detail page shows agent + therapy + scheduled time. Click **Mark completed**. Status chip flips. Both buttons disappear. Reload — still completed. (Terminal state is terminal.)
6. Open `/ailments`. Retire *Prompt fatigue*. The ailment disappears from the list and from the `report an ailment` dropdown on every agent's detail page. Agent records that previously reported it still display the historical report (soft-delete does not rewrite history).
7. Reinstate *Prompt fatigue*. It shows up everywhere again.
8. `/therapies/[id]/edit` on *Context reset* — uncheck one of the recommended ailments, add another. Save. The therapy's detail page reflects the new association set.

Edge cases:

- **Edit form with a blank required field** — error messages still echo back in the clinic's voice, previously-entered values re-populate.
- **Retire + immediate reinstate without a reload** — works, no stale state.
- **Try to cancel an already-completed appointment** — the action refuses (or the buttons aren't rendered); copy stays deadpan.

## Tone check — new user-facing strings

Every string the user sees after this phase ships, verified against the parody-clinic voice:

- Button: *"Retire from the clinic"*
- Button: *"Reinstate"*
- Flash: *"Retired. On the shelf if you need them again."*
- Flash: *"Welcome back."*
- Banner on retired detail: *"On the shelf."*
- Button: *"Mark completed"* → flash *"Noted. The clinic saw them."*
- Button: *"Mark cancelled"* → flash *"Taken off the books."*
- Retired-view heading: *"The shelf"*
- Empty retired view: *"Nothing retired. Everyone is in care."*
- Edit page eyebrow: *"Updating the record"*

No exclamations, no emoji, no first-person-plural ("we"), no second-person imperatives ("Please confirm…"). The clinic narrates; the user acts.

## Definition of done

- [ ] `npm run validate` passes.
- [ ] `npm run e2e` passes.
- [ ] Destructive-action audit recorded in a short note in this spec directory (or inline above).
- [ ] `specs/roadmap.md` — Phase 3 section marked complete with `[x]` on every bullet.
- [ ] `CHANGELOG.md` refreshed via `node .claude/skills/changelog/scripts/changelog.mjs`; the three or four new bullets rewritten to describe outcomes, not commit subjects.
- [ ] `README.md` "What you should see" mentions editing, the shelf, and appointment lifecycle.
- [ ] `docs/demo-script.md` has a Section 9 covering the edit → retire → reinstate flow.
- [ ] Branch merged into `main` with `--no-ff`, branch deleted.
