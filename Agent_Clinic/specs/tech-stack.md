# Tech Stack

AgentClinic is **server-side TypeScript, end to end**. One language, one deploy target, one `package.json`.

## Recommended framework: Next.js (App Router)

We use **Next.js with the App Router** as the single server-side TypeScript framework for both the API and the dashboard UI.

Why Next.js:

- **One project, one language.** Server routes, server components, and the React dashboard all live in the same TypeScript codebase — a good fit for Mary's "popular stack based on TypeScript" and for keeping demos simple.
- **Server-first by default.** App Router server components let the clinic render agents, ailments, therapies, and appointments directly from the database without an extra API hop; mutations go through server actions / route handlers.
- **Modern-browser ergonomics for free.** Fast navigations, streaming, and a sensible default dashboard shell — matches Steve's "attractive site that works well with a modern browser."
- **Good demo footprint.** `next dev` is one command; the booth laptop sees changes instantly.

## Data: SQLite

Persistence is **SQLite**, used as a single file on disk.

- One file = trivial to clone, reset, and demo offline at a conference booth.
- The schema stays visible and diff-able in the repo via migrations.
- Access goes through a thin, typed data layer (e.g. `better-sqlite3` with Drizzle or Kysely for typed queries) — not an ORM that hides SQL from students.
- No separate database server in dev or in demo deployments; production (if any) can swap drivers behind the same data layer later.

## Language & tooling

- **TypeScript** in `strict` mode on both server and client code.
- **Node.js LTS** as the runtime.
- **ESLint + Prettier** with the Next.js defaults.
- **Vitest** is the testing framework for validation — all automated validation in every feature spec's `validation.md` runs through Vitest. Unit tests, pure-logic tests, and data-layer tests all go through it; adding a `vitest` dependency to a feature is not a decision, it is already in the stack. A `npm run validate` script in `package.json` is the one command that must stay green before any feature merges — it runs typecheck, lint, and `vitest run` in order.
- **Playwright** handles end-to-end browser smoke tests (one per feature, not a replacement for Vitest).

## UI

- **React** via Next.js App Router server components; client components only where interactivity requires them.
- **Tailwind CSS** for styling — fast to demo, minimal custom CSS to maintain.
- A small, hand-rolled component set over any heavy design-system dependency, so the code stays readable as a teaching example.
- **Responsive design is the default, not a layer.** Every page works from a 360px-wide phone up to a 1440px-wide booth laptop — one layout, Tailwind's responsive utilities (`sm:`, `md:`, `lg:`) and any custom CSS using `min-width` media queries, mobile-first. No horizontal scroll at any supported width; readable type scale and tap-sized controls on phones.

### Brand

- Palette: **orange** `#f97316` and **black** `#0a0a0a`. Those two plus the neutral white/greys Tailwind already provides are the whole set — no secondary colors, no theme switching in Phase 0.
- Both colors live in `tailwind.config.ts` under `theme.extend.colors.brand` as `brand.orange` and `brand.black`, so code says `text-brand-orange` and `bg-brand-black`, never raw hex.
- Use orange as an **accent**, not a surface — thin borders, small labels, interactive affordances. Black is for strong headings and dense type. Body copy stays in neutral greys so the page reads calm, not Halloween.

## What we are **not** using (and why)

- No separate API server (Fastify/Express). Next.js route handlers cover it.
- No external database in dev. SQLite is the point.
- No state-management library (Redux, Zustand, etc.) until a feature actually needs one.
- No auth provider yet. Staff vs. agent is a stub we can harden later.
