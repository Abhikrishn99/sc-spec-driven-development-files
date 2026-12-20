# MVP · Validation

How we know the MVP is done and the branch can merge. Three layers: automated, manual, tone — plus a definition-of-done checklist.

## Automated

Run from `Agent_Clinic/` on a clean clone (no `node_modules`, no `data/`):

1. `npm install` — exits 0.
2. `npm run validate` — one gate, must exit 0. Chains:
   - `tsc --noEmit` under `strict`,
   - `next lint`,
   - `vitest run` (schema + data-layer + agents + ailments + therapies + appointments + seed).
3. `npm run db:migrate` — applies migrations `0000` through `0004`; second run no-ops.
4. `npm run db:seed` — inserts the fixture (idempotent on second run).
5. `npm run e2e` — Playwright: home smoke stays green AND the new `happy-path.spec.ts` lands green end-to-end.
6. `npm run dev` — boots on `:3000` with no unhandled errors; `predev` recreates the DB from scratch if `data/` was deleted.

Specific assertions required inside Vitest:

- Every new table has an idempotent insert test (first run creates, duplicate inserts behave per spec — unique constraint or append, whichever the schema uses).
- `agent_ailments` join: inserting a link both ways (via `/agents/[id]` and directly through the data layer) yields one row, no duplicates.
- Appointment Zod schema rejects: empty agent_id, non-existent therapy_id, scheduled_at in the past.
- Seed fixture: counts after `seedFixture()` match the spec (3 agents, 5 ailments, 4 therapies, 2 appointments), running it twice leaves the counts unchanged.

## Manual walkthrough

On a fresh clone, no network after `npm install`:

1. `npm install && npm run dev`. Open `/`.
2. See dashboard tiles with non-zero counts (from the seed) alongside the existing clinic info and migrations panel.
3. Click "Agents" tile → `/agents` → see at least 3 patients on file.
4. Click an agent → `/agents/[id]`. Use the "Report an ailment" form; refresh and see the new entry in that agent's Reported ailments section.
5. From `/appointments/new`, book one — pick an agent, pick a therapy, pick a datetime one hour from now. Submit. Land on confirmation copy in parody-clinic voice.
6. Return to `/` — "Today's appointments" tile has incremented, and if the appointment is within 24h it shows up in "Next appointment".
7. `/appointments?when=today`, `?when=upcoming`, `?when=past` each render only their partition.
8. Resize to 360px. Dashboard tiles stack to one column; list tables scroll horizontally only within their cell, not the whole page.

### Edge cases

- Submit any form with an empty required field — see the inline Zod error, no crash.
- Book an appointment with a `scheduled_at` in the past — Zod rejects with a useful message.
- Delete `data/agentclinic.db`, restart dev — migrate + seed rebuild it, everything on `/` looks the same.

## Tone check

- Every new user-facing string reads in the parody-clinic voice (examples in `requirements.md`). No exclamations, no emoji, no "Submit"-like generic button copy.
- Empty states are warm-deadpan ("The intake binder is empty. Add the first one below.") not "no data found".
- Confirmation copy ("Noted. The clinic will see them then.") never says "successful" or "created".
- Brand palette unchanged — orange only on borders/dividers (tile header rules, section rules), black on strong headings, body in neutrals. Dashboard does not tip into "orange-themed".

## Definition of done

The branch can merge to `main` when **all** of these hold:

- [ ] Automated steps 1–6 pass on a fresh clone.
- [ ] Manual walkthrough's 8 steps and 3 edge cases behave as described.
- [ ] Tone check passes on every new page and empty state.
- [ ] `specs/roadmap.md` Phase 1 and Phase 2 bullets each demonstrably true in the shipped code; both marked complete on this branch.
- [ ] `specs/mission.md` and `specs/tech-stack.md` unchanged (or changed only to tighten rules this phase surfaced — flagged in Prompt 3 clarifications, not slipped in silently).
- [ ] `README.md` has the two new screenshots and a link to `docs/demo-script.md`.
- [ ] `CHANGELOG.md` refreshed via the changelog skill before the merge.
- [ ] No TODOs, no `console.log`s in app code, no commented-out blocks.
