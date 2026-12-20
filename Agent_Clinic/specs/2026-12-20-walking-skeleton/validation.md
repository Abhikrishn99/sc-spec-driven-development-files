# Phase 0 — Walking Skeleton · Validation

How we know the walking skeleton is done and the branch can merge. Three layers: automated checks, a manual walkthrough, a tone check, and a definition of done. All must pass.

## Automated

Run from the `Agent_Clinic/` root on a clean clone (no `node_modules/`, no `data/`), network disconnected after `npm install`:

1. `npm install` — completes without errors; lockfile unchanged.
2. `npm run validate` — the one gate for validation; must exit 0. Runs in order: `typecheck` (`tsc --noEmit` under strict mode), `lint` (Next.js default ruleset), `test` (Vitest). Any failure in any step stops the gate.
3. The Vitest run inside step 2 must cover, at minimum: the schema exports (`clinic_info` and `__migrations` with the documented columns), the migrator's idempotency (first run applies pending migrations, second run no-ops), and the seed's idempotency (first run inserts one `clinic_info` row, second run inserts nothing).
4. `npm run db:migrate` (standalone, outside the gate) — applies the generated migration; a row per migration file appears in `__migrations`. Running it a second time is a no-op (no duplicate rows, no error).
5. `npm run e2e` (Playwright) — one green test: loads `/`, asserts the clinic name "AgentClinic" and at least one migration filename are visible.
6. `npm run dev` — boots on `http://localhost:3000`; terminal shows migrations and seed ran; no unhandled errors on boot.

Specific assertions required:
- `/` renders with **zero** client-side JS bundles from app code (server component only). Verify via the Network tab or `.next/analyze` — only Next.js framework chunks, no `app/page` client bundle.
- A single `clinic_info` row exists after seed; running seed again does not create a second row.
- Deleting `data/agentclinic.db` and re-running `npm run dev` recreates it, re-applies migrations, re-seeds, and the home page looks identical.

## Manual walkthrough

On a fresh clone, with no network after `npm install`:

1. Run `npm install && npm run dev`. Open `http://localhost:3000`.
2. See the clinic name (`AgentClinic`) as the heading and the tagline as the subheading, both in the parody-clinic voice.
3. See an "Applied migrations" panel listing at least one migration filename with a timestamp.
4. Stop the server, delete `data/agentclinic.db`, restart with `npm run dev`. The page looks the same — proves migrate + seed are idempotent and automatic.
5. Open a second tab to `/does-not-exist`. See the default Next.js 404 — no crash, no stack trace leaked.
6. Resize the browser from booth-laptop width down to a phone-narrow pane (360px). Layout stays readable at **every** width — 1440px, 1280px, 1024px, 768px, 480px, 360px — with **no horizontal scroll** at any of them, header rows reflowing comfortably, and applied-migrations list items stacking (filename above timestamp) on phone widths.

### Edge cases to check by hand

- Empty `__migrations` table (first boot): the panel shows the newly-applied migration after `db:migrate` runs, not an empty state.
- Corrupt DB file: delete `data/agentclinic.db` mid-session, hit refresh. The server either auto-recreates or fails with a clear error — not a silent blank page.
- No `data/` directory: `npm run dev` creates it before opening the DB file.

## Tone check

User-facing copy on `/` must match the parody-clinic voice set in `requirements.md`:

- Warm, deadpan, no exclamation marks, no emoji.
- Framing phrases around the seeded clinic name (e.g. "You are at:", "The clinic is open.") rather than restating the name as a greeting.
- No generic "Hello world" or placeholder lorem ipsum anywhere on the page or in the README's "What you should see" section.
- The applied-migrations panel is labeled plainly ("Applied migrations") — not cutesy, not jargon-heavy. The skeleton is allowed to be dry; it is not allowed to be bland.

## Brand check

Brand usage on `/` and in the frame must match `specs/tech-stack.md` and the Brand-palette In-Scope row of `requirements.md`:

- Orange appears only on borders and dividers — the 2px header bottom-border, the 1px footer top-border, the Applied-migrations section `border-t`. Never as body-sized text on plain white.
- The clinic-name `<h1>` uses `text-brand-black`; other typography uses neutral greys. The page reads as warm neutral with orange seams, not "orange-themed."
- Raw hex (`#f97316`, `#0a0a0a`) appears only in `app/globals.css`'s `:root` block as CSS custom-property declarations. Grep the codebase: outside that block, those two hex strings do not occur.
- Spot check at 360px, 768px, 1440px: orange borders remain visible as hairlines/thin rules, not slabs.

## Definition of done

The branch `phase-0-walking-skeleton` can merge to `main` when **all** of these hold:

- [ ] All six automated checks above pass on a fresh clone (step 2's `npm run validate` is the single gate; the other steps either feed it or are outside it).
- [ ] The manual walkthrough's six steps and three edge cases behave as described.
- [ ] The tone check passes on `/` and in `README.md`.
- [ ] `specs/roadmap.md` Phase 0's bullets are each demonstrably true in the code (scaffold, SQLite + typed layer + migrations folder, `/` reading a row, Vitest + Playwright with one smoke test each, one-command `npm run dev`).
- [ ] `specs/mission.md` and `specs/tech-stack.md` are **not** contradicted by anything shipped — no new frameworks, no new databases, no new state library.
- [ ] `README.md` shows the one-command bootstrap and the "What you should see" section.
- [ ] No TODOs, no commented-out dead code, no console logs left in app code.
- [ ] Commit history on the branch tells the story in the order of `plan.md`'s task groups (1 → 6), so a reviewer can walk it one group at a time.
