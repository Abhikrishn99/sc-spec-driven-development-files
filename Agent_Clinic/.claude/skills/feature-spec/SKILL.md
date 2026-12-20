---
name: feature-spec
description: Kicks off the next AgentClinic feature by finding the first incomplete phase in specs/roadmap.md, creating a branch, interviewing the user with three grouped questions (Scope / Decisions / Context), and writing a dated spec directory under specs/ with plan.md, requirements.md, and validation.md. Trigger when the user says "feature spec", "next phase", "start the next feature", "roadmap next", or invokes /feature-spec.
---

# Feature Spec — AgentClinic

This skill is the standard way to open a new feature on AgentClinic. It wraps the generic feature-spec workflow with the clinic's own conventions — the parody voice, the no-JavaScript form pattern, append-only writes, the `npm run validate` gate, and the changelog skill — so a spec written by this skill doesn't have to rediscover them.

## Workflow

### 1. Find the next phase

Read `specs/roadmap.md`. The next phase is the first `## Phase N — ...` section whose checklist items are all `[ ]`. Note its name — it determines the branch and the directory slug.

If every phase is marked **complete** (every item `[x]`), stop and tell the user. Suggest either (a) adding a new phase to the roadmap, with their input, or (b) picking from the "Deliberately deferred" list at the bottom of `roadmap.md`. Do **not** silently invent a phase.

### 2. Create the branch

```
git checkout -b phase-N-<kebab-name>
```

Use `main` as the branch point. If you are not on `main`, check with `git status` first — the user may have uncommitted work that should not ride along.

### 3. Interview the user — BEFORE writing any files

Use `AskUserQuestion` with exactly **three questions in one call**. One question per column below. Phrase each one in plain language, offer sensible options that match AgentClinic conventions, and always include a free-text escape hatch via the automatic "Other" option.

| Header | Question focus | AgentClinic-specific hints to mine for options |
|--------|---------------|------------------------------------------------|
| **Scope** | What the feature collects, exposes, or changes — fields, routes, data shape, which subset of the roadmap bullet to tackle in this slice | Pull suggested options from the roadmap bullet itself; include an "everything in the phase" option so the user can confirm full scope in one click |
| **Decisions** | Key implementation choices — storage shape, validation library, UX pattern, how it interacts with existing joins / tables | Zod for validation (default), no-JS forms via searchParams + `src/lib/form-state.ts`, append-only writes, Drizzle schemas in `src/db/schema.ts`, migrations per phase under `migrations/` |
| **Context** | Tone, constraints, and anything shaping the spec beyond pure mechanics | Parody-clinic voice on every new user-facing string (default), brand palette carve-outs, responsive design, test-expansion opportunities |

Do **not** write any files until the user has answered all three questions. One batch, three questions — no follow-ups.

### 4. Read guidance before drafting

Before writing the spec, read:

- `specs/mission.md` — stakeholder voices and tone
- `specs/tech-stack.md` — what to use and what to avoid (currently: Next.js App Router, TypeScript strict, Tailwind, SQLite + Drizzle, Zod, Vitest, Playwright, no-JS forms, append-only writes)
- `specs/roadmap.md` — the section you just picked
- The most recent prior spec directory under `specs/` — for naming cadence and section conventions

### 5. Create the spec directory

Name: `specs/YYYY-MM-DD-<feature-name>/` using today's UTC date and a kebab-case slug derived from the phase name (strip the article, e.g. `editing-and-deleting`, not `the-editing-and-deleting`).

#### `requirements.md`

- **Scope** — a short paragraph, then an **In-scope** table (one row per feature-sized decision: route, table, form, tile, test, doc) and an **Out-of-scope** list with one-line reasons.
- **Decisions** — table of (decision, choice, rationale). Draw the choices from the user's Decisions answer; rationale is one sentence each.
- **Context** — stack pointers (which files to look at), existing patterns to follow (link to `tech-stack.md` sections by heading), and concrete examples of the clinic's voice for any user-facing string this feature introduces.
- **Open questions** — anything the user explicitly flagged as deferred or unresolved.

#### `plan.md`

- Numbered task groups. For a typical AgentClinic feature the groups are: **Scaffolding** (deps, migrations, validation schemas), **Data** (schema + migrator SQL), **Routes & forms** (per-entity: list, detail, new), **Dashboard & nav** (tiles, header nav), **Tests** (Vitest + Playwright), **Docs & validate** (README, demo script, changelog skill, merge).
- Every group is independently implementable and ends at a point where `npm run validate` and `npm run e2e` still pass.
- Each group has numbered sub-tasks that name the specific file to create or edit.

#### `validation.md`

- **Automated gate** — `npm run validate` (typecheck → lint → vitest) and `npm run e2e` pass. List any new Vitest files the feature introduces and what they assert.
- **Manual walkthrough** — numbered steps the user can run against `npm run dev`. Include the "golden path" and two or three deliberate edge cases.
- **Tone check** — list each new user-facing string and confirm it reads in the clinic's deadpan parody voice. Required whenever the feature adds any new text the user sees.
- **Definition of done** — short checklist: roadmap marks updated, CHANGELOG refreshed via the `changelog` skill, branch merged with `--no-ff`, branch deleted.

### 6. Hand back

Confirm the spec is written, link the three files, and ask the user to review before implementation starts. The next step is theirs — usually "run the plan" or "any changes before we start building?".

## Constraints

- **Do not pick up new dependencies silently.** Zod, Drizzle, Vitest, Playwright, and better-sqlite3 are already in the stack. Anything else — Prisma, Zustand, a form library, an icon set — needs explicit user approval, recorded in `requirements.md` under Decisions.
- **Follow `tech-stack.md`.** The no-JS form pattern, append-only writes, and the brand/severity palette carve-out are load-bearing — a spec that drops them needs to say why, in the Decisions section.
- **Keep scope independently shippable.** If the user picks "everything in the phase" and the phase is large, consider splitting it into two spec directories; make that explicit in the plan.
- **Spec files are prose with tables, not code.** Keep the plan short enough to scan on one screen — about 10 groups max.
- The spec is written **once**. Implementation discoveries that force a scope change go into the spec via amendments, not silent edits that erase history.
