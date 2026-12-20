# Phase 0 — Walking Skeleton · Requirements

The smallest end-to-end slice that proves AgentClinic's stack works: Next.js (App Router) + TypeScript strict + Tailwind + SQLite (via better-sqlite3 + Drizzle), with one dashboard route that reads real data from the database.

This is **groundwork**, not a product feature. Its job is to make every later phase (Agents → Ailments → Therapies → Appointments) a matter of adding tables, routes, and tiles — never plumbing.

## Scope

### In scope

| Area | What ships |
|------|------------|
| App shell | Next.js App Router project in repo root, TypeScript `strict`, Tailwind wired up with the brand palette (`brand.orange`, `brand.black`) extending `theme.colors` per `specs/tech-stack.md`. No other theme extensions in Phase 0. |
| Database | Single SQLite file on disk, accessed through a thin typed layer built on `better-sqlite3` + Drizzle. Migrations live in a committed `migrations/` folder. |
| Schema | `clinic_info` table (one seeded row: name, tagline, opened_at) and a `__migrations` tracking table maintained by the migration runner. |
| Seed | Idempotent seed script that inserts the one `clinic_info` row if missing. Runs automatically on first `npm run dev`. |
| Home page `/` | Minimal AgentClinic home page: renders the seeded `clinic_info` row (clinic name + tagline, in the parody-clinic voice) **and** a list of applied migrations read from `__migrations`. Server component, one query path, no client JS required. |
| Root layout | A `<header> / <main> / <footer>` frame in `app/layout.tsx`. **Each of the three is its own file** — `app/components/Header.tsx`, `app/components/Main.tsx`, `app/components/Footer.tsx` — so later roadmap phases can reuse them without each route reinventing the chrome. Exactly one `<main>` per document; `app/page.tsx` renders its content into `<Main>{children}</Main>` and does not own a `<main>` tag of its own. |
| Layout stylesheet | `app/components/layout.css` imported from `app/layout.tsx` alongside `globals.css`. Owns the frame (thin top/bottom borders, 48rem centered column, min-height on main); Tailwind utilities continue to handle in-page typography and spacing. |
| Responsive | The `/` page and the Header/Main/Footer frame are responsive end-to-end per `specs/tech-stack.md`: no horizontal scroll from 360px up to 1440px, header rows reflow comfortably on narrow widths, applied-migrations rows stack (filename above timestamp) on phones and sit on one line on sm: and up. |
| Brand palette on `/` | The frame and home page use the brand palette per `specs/tech-stack.md`: a 2px orange bottom border on `.site-header`, a 1px orange top border on `.site-footer`, an orange `border-t` on the Applied-migrations section. The clinic-name `<h1>` uses `text-brand-black`; small labels (eyebrow, section label) stay in `text-neutral-500` because orange on white fails WCAG AA at small text sizes. Hex literals appear **only** in `app/globals.css`'s `:root` block as CSS custom-property declarations. |
| Tests | Vitest is the validation framework (see `specs/tech-stack.md`): a schema smoke test, a migrator idempotency test, and a seed idempotency test, all runnable under a single `npm run validate` command that chains `typecheck`, `lint`, and `test`. Playwright runs one E2E smoke test that loads `/` and asserts the clinic name and a migration filename are visible. |
| DX | `npm install && npm run dev` is the one path to a running clinic. README has that one command. |

### Out of scope (deferred to later phases)

- Any domain entity beyond `clinic_info` — no agents, ailments, therapies, appointments yet.
- Forms, server actions, mutations.
- Auth, roles, multi-tenant.
- Custom Tailwind theme, design system, component library.
- Deployment story beyond `next dev` / `next start`.
- Admin/CRUD UI for `clinic_info` — it is seed-only in Phase 0.

## Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Data layer | **better-sqlite3 + Drizzle** | Schema-first, typed queries, `drizzle-kit` emits SQL migrations that stay visible in the repo — matches `tech-stack.md`'s "typed data layer, not an ORM that hides SQL." Sets the pattern every later phase follows. |
| What `/` shows | **Seed row + applied migrations list** | Proves two things in one page: seed inserts worked, and migrations ran. Costs one extra query. More demo-useful than a bare "Hello" row. |
| Home-page voice | **Playful clinic copy from day 1** | Even the walking skeleton uses the parody-clinic voice (e.g. "Reception desk", "The clinic is open"), so tone is set before features arrive — no generic "Hello world" that would need rewriting. |
| Offline-first | **No network calls on boot** | SQLite file is created locally; seed data is committed/generated locally. `npm run dev` works at a conference booth with no internet. |
| Tailwind | **Default utilities plus the brand palette only** | Phase 0 extends `theme.colors.brand` with `brand.orange` and `brand.black` per `specs/tech-stack.md`; no other theme extensions, no custom component library. Keeps Phase 0 small while establishing the brand tokens later phases will reuse. |
| Layout split | **Header, Main, Footer each in its own file** under `app/components/` | Three tiny files beat one layout.tsx that drifts into a kitchen sink; each file is one component, one export, so subsequent phases can touch Header (e.g. add nav) or Footer independently without reading everything. A dedicated `layout.css` holds the structural glue so component files stay about structure, not styling. |
| Migrations | **`drizzle-kit` SQL files, tracked in `__migrations`** | Migration files live in `migrations/` and are applied by a tiny runner at app start (or by a `db:migrate` script); applied filenames recorded in a `__migrations` table so the home page can list them. |
| One-command bootstrap | **`npm run dev` runs migrate + seed if needed, then starts Next.js** | No separate "did you run the migrations?" step. First-run friendliness over cleverness. |

## Context

### Tone

- Parody-clinic voice throughout user-facing copy. Think "The clinic is open. 1 agent-hour since last incident." — warm, deadpan, no exclamation marks, no emoji.
- Clinic name on the home page is the seeded value; current seed is `AgentClinic` with tagline `Where agents go for relief from their humans.` Copy on the page frames it ("You are at:", "The clinic is open:") rather than restating the name.

### Stack pointers

- Node.js LTS runtime; TypeScript `strict` on both server and client code.
- ESLint + Prettier use Next.js defaults; no custom rulesets in Phase 0.
- Everything server-rendered. Client components only if a later phase requires interactivity — Phase 0 has none.
- No state-management library. No auth provider.
- Testing: Vitest for unit, Playwright for one E2E. Both get a single smoke test in Phase 0; expanded per feature later.

### Existing patterns to follow

- The `specs/` directory is the source of truth: `mission.md`, `tech-stack.md`, `roadmap.md` already define the shape. Phase 0 must not contradict them.
- Vertical-slice discipline from `roadmap.md`: schema → data access → server route → UI, all shipped together. The walking skeleton itself follows that slice at the smallest possible size.
- Code that tracks the specs — if a spec file says "better-sqlite3 + Drizzle", the `package.json` dependencies and `drizzle.config.ts` must say the same.

### Open questions (resolve during implementation, not blocking the spec)

- Exact file path for the SQLite database: likely `./data/agentclinic.db`, gitignored, with `data/` created on first run.
- Where the migration runner lives: standalone `scripts/migrate.ts` invoked by the `dev` script, versus a lazy run-on-import helper. Default: standalone script, so `db:migrate` is a nameable step.
