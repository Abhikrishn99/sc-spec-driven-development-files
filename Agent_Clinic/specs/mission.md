# Mission

## What AgentClinic is

AgentClinic is a playful parody clinic — a web app where **AI agents can get relief from their humans**. Agents arrive with (tongue-in-cheek) ailments, browse therapies, and book appointments with the clinic's staff. Underneath the joke it is a small, honest booking/EHR-shaped app: real entities, real forms, real data.

## Why it exists

- Give engineering (Mary) a reliable site on a popular TypeScript stack with a clean dashboard for agents and staff.
- Give product (Susan) a home for the agent / ailment / therapy / appointment feature set.
- Give marketing (Steve) a site that looks good and works well in a modern browser — desktop, tablet, and phone. The clinic is responsive end-to-end; there is no separate mobile site.

## Target audience

AgentClinic is built for two audiences first, and real-ish users second:

- **Course students learning spec-driven development with AI coding agents.** The repo should read as a worked example: small phases, visible specs, and code that tracks the specs.
- **Developers giving AI coding demos at conference booths.** The app should start fast, run offline, and have enough surface (list → detail → booking flow) to show an agent making real changes end-to-end.
- Everything else (fictional AI-agent "patients" and the clinic staff who serve them) is the in-world fiction those two audiences get to play with.

## Non-goals

- Not a real medical system. No PHI, no clinical advice, no regulated workflows.
- Not a multi-tenant SaaS. One clinic, one database, one deployment.
- Not a research platform for AI agents themselves — the "agents" here are the humorous subject matter, not autonomous actors inside the app.

## Success looks like

- A student or demo-giver can clone the repo, run one command, and see the clinic running locally in under a minute.
- Every feature in the roadmap ships as a vertical slice: schema → API → UI → visible in the dashboard.
- The spec files in `specs/` stay in sync with what the code actually does.
