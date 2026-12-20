# MVP — Agents · Ailments · Therapies · Appointments · Dashboard · Requirements

A single branch that lands the whole clinic as a demo-able product. Folds **Phase 1 (Agents)** and the entirety of **Phase 2 (Ailments / Therapies / Appointments / Dashboard polish & demo pass)** from `specs/roadmap.md` into one vertical cut.

This is intentionally the largest MVP shape: the booking flow only reads as a real thing when all four entities and the dashboard land together. The spec and the code are the first time this project has anything that would look like a clinic to a visitor.

## Scope

### In scope

| Area | What ships |
|------|------------|
| Agents | `agents` table (id, name, model, intake_notes, created_at). `/agents` server-rendered list; `/agents/[id]` detail page with ailment-reporting sub-flow. `/agents/new` server-action form with Zod validation. |
| Ailments | `ailments` table (id, name, description, severity). `/ailments` list + `/ailments/[id]` detail. `/ailments/new` server-action form. `agent_ailments` join (`agent_id`, `ailment_id`, `reported_at`) created from the agent detail page's "report an ailment" form. |
| Therapies | `therapies` table (id, name, description, duration_minutes). `/therapies` list + `/therapies/[id]` detail. `/therapies/new` server-action form. `ailment_therapies` join (`ailment_id`, `therapy_id`) curated with the therapy-create form (optional field selects ailments to associate). Ailment detail page shows "Recommended therapies" from the join. |
| Appointments | `appointments` table (id, agent_id, therapy_id, scheduled_at, status). `/appointments/new` server-action booking form (pick agent → pick therapy → pick time → status defaults to `scheduled`). `/appointments` list page with Today / Upcoming / Past tabs. |
| Dashboard | `/` adds tiles alongside the existing clinic info + migrations panel: Agent count, Ailment count, Therapy count, Next appointment, Appointments today. Each tile links to its own list page. Empty states (readable, not empty-boxy). Seed data (a handful of agents, ailments, therapies, two appointments spanning today and next week) so a fresh clone looks alive. |
| Validation | **Zod + server actions** is the pattern every form follows. One Zod schema per form, next to its route; `action` parses `FormData`, returns typed field errors; the page renders them inline. No `use client` for forms — progressive-enhancement, works without JS. |
| Testing | New Vitest data-layer tests for every new table (insert / select against in-memory SQLite, same pattern as `tests/data-layer.test.ts`). **One** Playwright happy-path E2E matching the roadmap's "create agent → log ailment → book appointment → see on dashboard" bullet. No per-route Playwright beyond the existing home smoke. |
| Demo pass | README gains screenshots of `/` and the booking flow; a `docs/demo-script.md` with a 60-second walkthrough any booth-visitor can follow. |

### Out of scope (deferred, matching `specs/roadmap.md`)

- Real auth or staff/agent roles; no sessions.
- Multi-clinic / multi-tenant.
- Notifications, calendar integration, reminders.
- Edit / delete flows — MVP is append-only. "Cancel an appointment" becomes a status transition, not a delete.
- Any hosted deployment beyond `next dev` / `next start`.
- Visual regression testing.

## Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Form validation + mutation | **Zod + Next.js server actions** | Explicit, strongly typed, no client JS. Schemas live next to the route file that uses them; failed parse returns `{ errors: Record<field, string> }` the server component renders. One pattern copied across every form. |
| Validation dependency | Add `zod` to `dependencies`; keep `drizzle-zod` **out** for now | We want validation schemas to be prose about product rules (`name.min(1).max(80)`), not auto-derived from the DB. If duplication gets painful later, revisit. |
| Mutations | **Server actions only** (no API routes) | Matches Next.js App Router defaults; forms post to the action, action redirects to the new resource. Keeps `use client` out of Phase-0/1/2 code. |
| Append-only writes | No edit/delete UI | Keeps MVP small and the audit story honest. Cancel-an-appointment is a status update (`status = "cancelled"`), still a write, not a destroy. |
| Status enum | TypeScript union + Zod literal union, stored as `text` | `"scheduled" \| "completed" \| "cancelled"`. No separate lookup table — enum values are user-facing labels. |
| Dashboard tiles | Each tile is a server component that runs its own query | Simpler than a single mega-query. If performance matters later, batch with a context. |
| Seed data | Extend `scripts/seed.ts` to insert a small fixture if each table is empty | Idempotent per table (same pattern as `clinic_info`). A clone shows a living clinic without touching production-style migrations. |
| Playwright | One happy-path E2E; no per-route tests this phase | User explicitly deferred per-route tests. Keeps CI time low; the data-layer suite plus the happy-path E2E catches the regressions that matter. |

## Context

### Tone

- Every new user-facing string uses the parody-clinic voice from `specs/mission.md`: warm, deadpan, no emoji, no exclamations. Examples:
  - Agents list heading: "Patients on file" (not "All agents").
  - Empty state for ailments: "The intake binder is empty. Add the first one below." (not "No ailments yet.").
  - Appointment confirmation copy: "Noted. The clinic will see them then." (not "Appointment created successfully!").
- Form labels stay plain and medical-flavored ("Primary ailment", "Scheduled for", "Intake notes") — never "Submit", always a verb that reads as clinic work ("File", "Admit", "Book").

### Stack pointers

- Server components by default. `use client` only when `action` state is truly client-side (none needed in MVP).
- Follow the data-layer pattern established in Phase 0: pure core functions in `src/db/*.ts`, CLI wrappers in `scripts/`, Vitest tests in `tests/`.
- Brand palette from `specs/tech-stack.md` continues — orange only on borders / dividers / section rules, black on strong headings, body in neutrals. Dashboard tiles use orange `border-t` dividers between header and value.
- Responsive from `specs/tech-stack.md` continues — every new page works 360px → 1440px with no horizontal scroll, mobile-first CSS where plain CSS is needed.
- Component prop shapes are **exported named `type`s** per the tech-stack convention — `AgentsListProps`, `AppointmentFormProps`, etc. No anonymous inline shapes.

### Existing patterns to follow

- Drizzle schemas in `src/db/schema.ts`; one `sqliteTable` per table, one `drizzle-kit` migration per change. Join tables use composite primary keys.
- The migrator (`src/db/migrator.ts`) and seeder (`src/db/seeder.ts`) stay thin and testable; new seed logic extends `seedClinic` (or sits beside it) and remains idempotent.
- Pages are server components; forms sit in `app/<area>/new/page.tsx` (or similar) and import a server `action` from an adjacent file.

### Open questions (resolved during implementation unless they block)

- Appointment time picker UX — native `<input type="datetime-local">` for Phase 0's no-client-JS rule, or a small controlled component later? Start with native.
- Whether the "create agent → log ailment → book appointment" Playwright E2E should share the dev-server DB or use a dedicated test DB. Start by sharing (the seed data is stable; test writes are append-only). If flakiness shows up, switch to a Playwright `globalSetup` that points `AGENTCLINIC_DB` at a disposable file.
- Dashboard-tile layout at 360px — four tiles in a 2×2 grid, or one column? Start with one column mobile, two per row at `sm:`, four across at `lg:`.
