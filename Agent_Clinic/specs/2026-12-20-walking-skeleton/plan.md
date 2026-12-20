# Phase 0 — Walking Skeleton · Plan

Numbered task groups. Each group is independently implementable and leaves the repo in a working state. Groups 1–3 are the plumbing; group 4 is the visible walking skeleton; groups 5–6 are the quality net around it.

## 1. Project scaffolding

1.1. Initialize a Next.js (App Router) project in the `Agent_Clinic/` root with TypeScript in `strict` mode. Keep the existing `specs/` tree and `README.md` intact; retire the placeholder `src/index.ts` + minimal `package.json`/`tsconfig.json`.
1.2. Install and configure Tailwind CSS with default utilities only — no custom theme, colors, or component library yet.
1.3. Add ESLint + Prettier using Next.js defaults; verify `npm run lint` passes on the fresh scaffold.
1.4. Add a `.gitignore` entry for `node_modules/`, `.next/`, and the `data/` directory that will hold the SQLite file.

## 2. Data layer

2.1. Add dependencies: `better-sqlite3`, `drizzle-orm`, `drizzle-kit` (dev).
2.2. Create `src/db/client.ts` exporting a typed Drizzle client built on `better-sqlite3`, pointed at `./data/agentclinic.db`. Create the `data/` directory on first open.
2.3. Create `drizzle.config.ts` pointing at `src/db/schema.ts` and a `migrations/` folder at repo root.
2.4. Add npm scripts: `db:generate` (drizzle-kit generate), `db:migrate` (runs the migration runner from step 3.3).

## 3. Schema, migrations, and seed

3.1. Define `src/db/schema.ts` with two tables: `clinic_info` (`id` PK, `name` text, `tagline` text, `opened_at` timestamp) and `__migrations` (`id` PK, `filename` text unique, `applied_at` timestamp).
3.2. Run `db:generate` to produce the initial SQL migration file under `migrations/`.
3.3. Write `scripts/migrate.ts`: a tiny runner that reads SQL files from `migrations/`, skips any whose filename is already in `__migrations`, applies the rest in a transaction, and records them.
3.4. Write `scripts/seed.ts`: idempotent — if `clinic_info` has no rows, insert one (`name: "AgentClinic"`, `tagline: "Where agents go for relief from their humans."`, `opened_at: now`).
3.5. Wire `npm run dev` to run `db:migrate` and `seed` before starting Next.js, so a fresh clone needs no extra steps.

## 4. Home page `/` — minimal AgentClinic home page

4.1. Add a server component at `app/page.tsx` that queries the one `clinic_info` row and the full list of `__migrations` rows (ordered by `applied_at`).
4.2. Render the clinic name as the page heading and the tagline as a subheading, in the parody-clinic voice ("You are at:", "The clinic is open."). No exclamation marks, no emoji.
4.3. Below the heading, render an "Applied migrations" panel: a simple list of `filename` + `applied_at`, so the page visibly proves migrations ran.
4.4. Style with default Tailwind utilities only — readable type scale, centered column, no custom theme. Must look intentional at a booth laptop resolution without being decorated.
4.5. Add `app/layout.tsx` with a minimal HTML shell (`<html lang="en">`, Tailwind globals imported, page title "AgentClinic").
4.6. No client components, no `use client`, no fetch to `/api/*` — one server-side query path through the Drizzle client.

## 5. Tests

5.1. Install and configure Vitest for the server-side TypeScript project; add `npm test` script.
5.2. Write one Vitest smoke test: import the Drizzle schema, assert that `clinic_info` and `__migrations` are exported and have the expected column names.
5.3. Add a Vitest suite for the migrator and seed: run both against an in-memory SQLite DB, assert first-run applies/inserts and second-run no-ops. Extract the core logic from `scripts/migrate.ts` and `scripts/seed.ts` into importable functions (e.g. `src/db/migrator.ts`, `src/db/seeder.ts`) so the Vitest suite can invoke them without a child process. The CLI scripts become one-liners that call the core function against the real DB.
5.4. Add a `npm run validate` script that runs `typecheck && lint && test` in order — this is the single validation gate `validation.md` depends on.
5.5. Install and configure Playwright with a single browser; add `npm run e2e` script and a basic `playwright.config.ts` that runs against `npm run dev` on a known port.
5.6. Write one Playwright smoke test: start the app, load `/`, assert that the text "AgentClinic" and at least one migration filename are visible on the page.

## 6. Developer experience & docs

6.1. Update `README.md` with the one-command bootstrap: `npm install && npm run dev`. Mention that this runs migrations, seeds the DB, then opens the clinic on `http://localhost:3000`.
6.2. Add a short "What you should see" section to the README: clinic name, tagline, and the applied-migrations list — matching the home page from group 4.
6.3. Verify offline-first: disconnect network, delete `data/agentclinic.db` and `node_modules/`, then run `npm install && npm run dev` from a warm npm cache. The clinic must come up with the seeded row visible.
6.4. Commit the final state on the `phase-0-walking-skeleton` branch; do not merge yet — validation (see `validation.md`) gates the merge.

## 7. Main layout component — Header / Main / Footer + CSS

Pulled out of group 4 after the first `/` page shipped: the single-page `<main>` wrapper in `app/page.tsx` grew into a frame the next phase's routes will also need, so it moves up into the root layout as three small subcomponents sharing one stylesheet.

7.1. Create `app/components/Header.tsx` — **its own file**, one default-or-named export, renders `<header>` with the clinic badge ("AgentClinic") and a muted "Reception desk" label on the right.
7.2. Create `app/components/Main.tsx` — **its own file**, renders `<main>` and accepts `children`, so later pages render into the same slot without each one owning a `<main>`.
7.3. Create `app/components/Footer.tsx` — **its own file**, renders `<footer>` with a short note pointing to `specs/` for what comes next.
7.4. Create `app/components/layout.css` — structural glue for the frame (thin top/bottom borders, 48rem centered column, min-height on main). Tailwind utilities keep handling in-page typography and spacing; this stylesheet owns the chrome.
7.5. Update `app/layout.tsx` to import `layout.css` alongside `globals.css` and render `<Header />`, `<Main>{children}</Main>`, `<Footer />`.
7.6. Drop the `<main>` wrapper from `app/page.tsx` (now a `<div>`) so there is exactly one `<main>` per document.
7.7. Re-run the group 5 smoke tests — the Playwright assertions for the clinic name and migration list must still pass without changes.
7.8. Make the frame and the home page responsive per `specs/tech-stack.md`: mobile-first CSS in `layout.css` (reduce header/footer padding at `max-width: 640px`; wrap `.site-header__inner` gracefully), and Tailwind `flex-col sm:flex-row` on the applied-migrations list items so filenames stack above timestamps on phones. No horizontal scroll from 360px upward.

## 8. Brand palette

Added after a three-perspective deep review on `brand-and-props`: Phase 0 ships with the project's brand colors wired up end-to-end, applied as accents only, with contrast checked against WCAG AA.

8.1. Register `brand.orange` (`#f97316`) and `brand.black` (`#0a0a0a`) in `tailwind.config.ts` under `theme.extend.colors.brand`.
8.2. Expose the same values as CSS custom properties `--brand-orange` and `--brand-black` in `app/globals.css`'s `:root` block. Those two declarations are the only raw-hex occurrences in the whole app.
8.3. `app/components/layout.css` references the tokens via `var(--brand-orange)` / `var(--brand-black)` — no raw hex. Header gets a 2px orange bottom border, footer gets a 1px orange top border, the badge takes brand-black.
8.4. `app/page.tsx` uses `text-brand-black` on the clinic-name `<h1>` and `border-brand-orange` on the Applied-migrations section. Small labels (eyebrow + section label) stay in `text-neutral-500` because orange on white fails WCAG AA for `text-sm`.
8.5. `validation.md` gains a Brand check inside the tone section; `requirements.md` gains a Brand-palette In-Scope row.
