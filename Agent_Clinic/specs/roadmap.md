# Roadmap

High-level implementation order, in very small **vertical slices**. Each phase ships end-to-end — schema → data access → server route/action → UI in the dashboard — before the next phase starts. Every phase is independently demo-able at a booth.

## Phase 0 — Walking skeleton (groundwork) — **complete**

Not a feature; the smallest thing that proves the stack works. Spec and worked history at `specs/2026-12-20-walking-skeleton/`.

- [x] Scaffold Next.js (App Router) + TypeScript strict + Tailwind.
- [x] Add SQLite with the typed data layer and a migrations folder.
- [x] Add one dashboard route (`/`) that reads a hardcoded row from SQLite and shows it.
- [x] Vitest + Playwright configured, each with one passing smoke test.
- [x] `npm run dev` starts the clinic; `README` has the one command.
- [x] Root layout refactored into Header / Main / Footer subcomponents, each in its own file, with a dedicated `layout.css`.
- [x] Brand palette (orange + black) wired into Tailwind and CSS custom properties; applied as accents on the Phase 0 home page per `specs/tech-stack.md`.

## Phase 1 — Agents — **complete** (shipped with Phase 2)

The clinic's "patients." Shipped as part of the MVP spec at `specs/2026-12-20-mvp/` rather than its own branch — the booking flow needed agents first and splitting a merge between Phase 1 and Phase 2 would have left `main` in a state where the demo didn't connect end-to-end.

- [x] `agents` table + migration: id, name, model (e.g. "gpt-ish"), intake notes, created_at.
- [x] List page `/agents` — server-rendered table.
- [x] Detail page `/agents/[id]`.
- [x] "New agent" form (server action) with minimal validation (Zod).
- [x] Dashboard tile: agent count.

## Phase 2 — Ailments, Therapies, Appointments & demo pass — **complete**

The rest of the clinic, shipped as one phase so the booking flow comes together end-to-end before any polish starts. Spec and worked history at `specs/2026-12-20-mvp/`.

### Ailments

- [x] `ailments` table + migration: id, name, description, severity.
- [x] `/ailments` list + detail.
- [x] Admin-ish form to add an ailment.
- [x] Link from an agent's detail page: "report an ailment" → creates an `agent_ailments` row.

### Therapies

- [x] `therapies` table + migration: id, name, description, duration_minutes.
- [x] `/therapies` list + detail.
- [x] On an ailment's detail page, show "recommended therapies" (join table `ailment_therapies`).

### Appointments

- [x] `appointments` table + migration: id, agent_id, therapy_id, scheduled_at, status.
- [x] Booking form: pick an agent, pick a therapy, pick a time → server action creates the appointment.
- [x] `/appointments` list (today / upcoming / past tabs).

### Dashboard polish & demo pass

- [x] Dashboard home (`/`) pulls tiles — agents, ailments, therapies, today, next appointment — into one view for staff.
- [x] Empty states and seed data (3 agents, 5 ailments, 4 therapies, 2 appointments) so a fresh clone looks alive.
- [x] Playwright happy-path: file an agent → book an appointment → see it on the calendar and the dashboard.
- [x] README "What you should see" and `docs/demo-script.md` for the 4-minute walkthrough.

## Phase 3 — Editing & deleting — **complete**

The MVP is append-only on purpose; this phase is the first that lets a staffer fix a typo or retire a record. Spec at `specs/2026-12-20-editing-and-deleting/`.

- [x] Soft-delete columns (`deleted_at`) on agents, ailments, therapies; migration `0005_soft_delete.sql`.
- [x] Every list, select, and tile filters on live rows by default.
- [x] Edit routes `/<entity>/[id]/edit` for agents, ailments, therapies — reuse the create Zod schemas.
- [x] Retire / Reinstate actions on detail pages, with parody-voice confirmations.
- [x] `?deleted=1` "shelf" view on each list page.
- [x] `/appointments/[id]` detail page with **Mark completed** and **Mark cancelled** actions (terminal states are terminal).
- [x] Vitest: soft-delete filter behavior; Playwright: edit → retire → reinstate round-trip.
- [x] Destructive-action audit recorded in the spec: no cascades reach parent tables; join rows survive retire.
- [x] README + demo script updated for the new flow.

## Deliberately deferred (not in scope yet)

- Real auth / roles (staff vs. agent).
- Multi-clinic / multi-tenant.
- Real notifications or calendar integration.
- Any hosted deployment story beyond `next dev` and `next start`.
