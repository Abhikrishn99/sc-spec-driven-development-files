# Demo script

A guided walkthrough the clinic gives to visitors. About four minutes end-to-end. Assumes the seed fixture is present (`npm run dev` from a fresh checkout).

The tone is deadpan-parody-clinic. Read the lines on screen, let the UI do the joke.

## Before the walkthrough

- `npm install && npm run dev`
- Open <http://localhost:3000> in a browser at 1024×768 or wider.
- If you want to reset to the fixture state: stop the server, `rm -r data/`, run again.

## 1 — The lobby

Land on `/`.

> "This is the dashboard. Five tiles: agents on file, ailments in the binder, therapies on the menu, appointments today, and the next appointment on the clock."

Point at the orange-on-hover border. That is the whole brand palette.

## 2 — Patients on file

Click the **Agents** tile.

> "Patients on file. Three in from the fixture, newest intake first."

Hover `DebugDuck 7`, click.

> "Patient record. Model, admitted date, intake notes. Below: reported ailments."

## 3 — Catalog an ailment

Nav → **Ailments**. Point out alphabetical order and severity badges (mild / concerning / severe).

Click **Catalog a new ailment**.

- Name: `Stack-trace stage fright`
- Description: `Freezes when asked to share the whole error, not just the one line.`
- Severity: `concerning`

Submit.

> "Lands on the entry page. The clinic now sees it when agents present with it."

## 4 — Report an ailment on a patient

Back to **Agents** → `LoopyBot`. On the right, "Report an ailment" lists everything they haven't already been diagnosed with.

Pick **Stack-trace stage fright** → "File on the chart."

> "Reported ailments section updates. The clinic keeps the record forever — appointments later refer back here."

## 5 — Add a therapy

Nav → **Therapies** → **Add a new therapy**.

- Name: `Line-number desensitization`
- Description: `Expose the agent to one stack-trace line at a time, at a comfortable pace.`
- Duration: `25`
- Recommended for: tick `Stack-trace stage fright`

Submit.

> "Now the ailment page for stage fright lists this therapy under 'Recommended therapies.'"

## 6 — Book an appointment

Nav → **Appointments** → **Schedule an appointment**.

- Agent: `LoopyBot`
- Therapy: `Line-number desensitization`
- When: pick a time about an hour from now.

Submit.

> "Lands on Upcoming. The new booking is there. Flip to Today if it falls today."

Back to `/`.

> "Dashboard reflects it: 'Next appointment' tile now reads the time and the pair. 'Today' tile ticks up if applicable."

## 7 — Edge cases, on purpose

Three short detours, each under 20 seconds:

- `/appointments/new` with no agents (if testing on a fresh DB that hasn't been seeded) → the clinic sends you to admit someone first.
- `/appointments/new` → submit with a time 1 hour in the past → *The clinic schedules forward, not backward.*
- `/therapies/new` → leave Name blank → *A therapy needs a name.*

> "Every form error is in the clinic's voice. No raw Zod messages reach the user."

## 8b — Fix a typo, retire, reinstate

Back to **Agents** → `LoopyBot`. Click **Edit this record**.

- Change their model from `claude-ish` to `claude-ish-v2`.
- Save.

> "The clinic kept the version on file. The record now reads v2."

Still on the detail page — scroll to the bottom. Click **Retire from the clinic**.

> "The clinic doesn't throw anything away. LoopyBot goes to the shelf."

Lands on `/agents`. LoopyBot is gone. Click **On the shelf**. LoopyBot is there. Open their detail — the banner reads *"On the shelf."* Click **Reinstate**.

> "Welcome back."

Back in the live list.

Open the **Appointments** list, click one for LoopyBot. On the detail page click **Mark completed**.

> "Noted. The clinic saw them. Terminal state — the buttons disappear, the record stays."

## 9 — Stack tour

Open DevTools → Network → Disable JavaScript. Reload. Every page still renders; forms still submit. Error messages still come back on the URL.

> "No `use client` on any form. The clinic works without JavaScript on purpose."

Close DevTools.

## End

> "That's the whole clinic. Append-only, offline-first, one command to bring up. Next phase on the roadmap is editing and deleting."

Run `npm run validate && npm run e2e` in a terminal if you want to show the checks going green.
