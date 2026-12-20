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

## Phase 1 — Agents

The clinic's "patients."

- `agents` table + migration: id, name, model (e.g. "gpt-ish"), intake notes, created_at.
- List page `/agents` — server-rendered table.
- Detail page `/agents/[id]`.
- "New agent" form (server action) with minimal validation.
- Dashboard tile: agent count.

## Phase 2 — Ailments, Therapies, Appointments & demo pass

The rest of the clinic, shipped as one phase so the booking flow comes together end-to-end before any polish starts. Folds in what were previously Phase 2 (Ailments), Phase 3 (Therapies), Phase 4 (Appointments) and Phase 5 (Dashboard polish & demo pass). Still delivered in **vertical slices** inside the phase — data → route → UI → dashboard tile per sub-area — but no merge to `main` until the whole slice (ailment → therapy → appointment → dashboard) demos end-to-end.

### Ailments

- `ailments` table + migration: id, name, description, severity.
- `/ailments` list + detail.
- Admin-ish form to add an ailment.
- Link from an agent's detail page: "report an ailment" → creates an `agent_ailments` row.

### Therapies

- `therapies` table + migration: id, name, description, duration_minutes.
- `/therapies` list + detail.
- On an ailment's detail page, show "recommended therapies" (simple join table `ailment_therapies`).

### Appointments

- `appointments` table + migration: id, agent_id, therapy_id, scheduled_at, status.
- Booking form: pick an agent, pick a therapy, pick a time → server action creates the appointment.
- `/appointments` list (today / upcoming / past tabs).

### Dashboard polish & demo pass

- Dashboard home (`/`) pulls tiles from Phase 1 (agents) and from the ailments / therapies / appointments sub-areas above into one view for staff.
- Empty states and seed data so a fresh clone looks alive.
- One Playwright end-to-end test: create an agent → log an ailment → book an appointment → see it on the dashboard.
- README screenshots and a 60-second demo script.

## Deliberately deferred (not in scope yet)

- Real auth / roles (staff vs. agent).
- Multi-clinic / multi-tenant.
- Real notifications or calendar integration.
- Any hosted deployment story beyond `next dev` and `next start`.
