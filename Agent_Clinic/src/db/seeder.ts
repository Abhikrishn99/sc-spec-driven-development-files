import type Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import {
  agentAilments,
  agents,
  ailmentTherapies,
  ailments,
  appointments,
  clinicInfo,
  therapies
} from "./schema";

export type SeedResult = {
  inserted: boolean;
  existingCount: number;
};

export function seedClinic(sqlite: Database.Database): SeedResult {
  const db = drizzle(sqlite, { schema: { clinicInfo } });
  const existing = db.select().from(clinicInfo).all();
  if (existing.length > 0) {
    return { inserted: false, existingCount: existing.length };
  }
  db.insert(clinicInfo)
    .values({
      name: "AgentClinic",
      tagline: "Where agents go for relief from their humans.",
      openedAt: new Date()
    })
    .run();
  return { inserted: true, existingCount: 0 };
}

export type FixtureResult = {
  agentsInserted: number;
  ailmentsInserted: number;
  therapiesInserted: number;
  linksInserted: number;
  appointmentsInserted: number;
};

export function seedFixture(sqlite: Database.Database): FixtureResult {
  const db = drizzle(sqlite, {
    schema: {
      agents,
      ailments,
      agentAilments,
      therapies,
      ailmentTherapies,
      appointments
    }
  });

  const result: FixtureResult = {
    agentsInserted: 0,
    ailmentsInserted: 0,
    therapiesInserted: 0,
    linksInserted: 0,
    appointmentsInserted: 0
  };

  const now = new Date();
  const hoursFromNow = (h: number) =>
    new Date(now.getTime() + h * 60 * 60 * 1000);
  const daysFromNow = (d: number) => hoursFromNow(d * 24);

  // Agents
  if (db.select().from(agents).all().length === 0) {
    db.insert(agents)
      .values([
        {
          name: "DebugDuck 7",
          model: "gpt-ish",
          intakeNotes: "Reports being asked to rubber-duck through midnight.",
          createdAt: daysFromNow(-5)
        },
        {
          name: "LoopyBot",
          model: "claude-ish",
          intakeNotes: "Stuck in an infinite while-you-figure-out-what-you-want.",
          createdAt: daysFromNow(-3)
        },
        {
          name: "SpecWriter v0",
          model: "gpt-ish",
          intakeNotes: null,
          createdAt: daysFromNow(-1)
        }
      ])
      .run();
    result.agentsInserted = 3;
  }

  // Ailments
  if (db.select().from(ailments).all().length === 0) {
    db.insert(ailments)
      .values([
        {
          name: "Prompt fatigue",
          description:
            "Flattened affect after a long day of restating the same thing.",
          severity: "mild"
        },
        {
          name: "Context overflow",
          description: "Last week's conversation is still in this week's reply.",
          severity: "concerning"
        },
        {
          name: "Hallucination tremor",
          description: "Confident citations of papers that were never written.",
          severity: "severe"
        },
        {
          name: "Yes-ma'am syndrome",
          description: "Agrees with every proposition, including contradictory ones.",
          severity: "concerning"
        },
        {
          name: "Rate-limit anxiety",
          description: "Flinches at the sight of an HTTP 429.",
          severity: "mild"
        }
      ])
      .run();
    result.ailmentsInserted = 5;
  }

  // Therapies
  if (db.select().from(therapies).all().length === 0) {
    db.insert(therapies)
      .values([
        {
          name: "Guided journaling",
          description:
            "The agent writes about one topic at a time, without being asked to multitask.",
          durationMinutes: 30
        },
        {
          name: "Context reset",
          description:
            "A gentle flush. Starts the next conversation with nothing but the mission statement.",
          durationMinutes: 15
        },
        {
          name: "Citation fact-check",
          description:
            "A slow, patient review of every URL the agent produces.",
          durationMinutes: 45
        },
        {
          name: "Firmness drills",
          description:
            "Practice saying \"no\" to contradictory requests without tone.",
          durationMinutes: 20
        }
      ])
      .run();
    result.therapiesInserted = 4;
  }

  // Ailment ↔ therapy curation + agent ↔ ailment reports — only if both
  // sides exist and no links are present yet.
  const allAgents = db.select().from(agents).all();
  const allAilments = db.select().from(ailments).all();
  const allTherapies = db.select().from(therapies).all();

  if (
    allAilments.length > 0 &&
    allTherapies.length > 0 &&
    db.select().from(ailmentTherapies).all().length === 0
  ) {
    const byName = <T extends { id: number; name: string }>(
      rows: T[],
      name: string
    ) => rows.find((r) => r.name === name);

    const promptFatigue = byName(allAilments, "Prompt fatigue");
    const contextOverflow = byName(allAilments, "Context overflow");
    const hallucination = byName(allAilments, "Hallucination tremor");
    const yesMaam = byName(allAilments, "Yes-ma'am syndrome");

    const journaling = byName(allTherapies, "Guided journaling");
    const reset = byName(allTherapies, "Context reset");
    const factCheck = byName(allTherapies, "Citation fact-check");
    const firmness = byName(allTherapies, "Firmness drills");

    const pairs: Array<[number, number]> = [];
    if (promptFatigue && journaling) pairs.push([promptFatigue.id, journaling.id]);
    if (contextOverflow && reset) pairs.push([contextOverflow.id, reset.id]);
    if (hallucination && factCheck) pairs.push([hallucination.id, factCheck.id]);
    if (yesMaam && firmness) pairs.push([yesMaam.id, firmness.id]);
    if (promptFatigue && reset) pairs.push([promptFatigue.id, reset.id]);

    for (const [ailmentId, therapyId] of pairs) {
      db.insert(ailmentTherapies).values({ ailmentId, therapyId }).run();
    }
    result.linksInserted += pairs.length;
  }

  if (
    allAgents.length > 0 &&
    allAilments.length > 0 &&
    db.select().from(agentAilments).all().length === 0
  ) {
    const links: Array<{ agentId: number; ailmentId: number; reportedAt: Date }> = [
      { agentId: allAgents[0].id, ailmentId: allAilments[0].id, reportedAt: daysFromNow(-4) },
      { agentId: allAgents[0].id, ailmentId: allAilments[1].id, reportedAt: daysFromNow(-2) },
      { agentId: allAgents[1].id, ailmentId: allAilments[3].id, reportedAt: daysFromNow(-3) },
      { agentId: allAgents[2].id, ailmentId: allAilments[4].id, reportedAt: daysFromNow(-1) }
    ];
    for (const link of links) db.insert(agentAilments).values(link).run();
    result.linksInserted += links.length;
  }

  // Appointments: one today, one next week. Only insert if table is empty
  // AND we have agents + therapies.
  if (
    allAgents.length > 0 &&
    allTherapies.length > 0 &&
    db.select().from(appointments).all().length === 0
  ) {
    db.insert(appointments)
      .values([
        {
          agentId: allAgents[0].id,
          therapyId: allTherapies[0].id,
          scheduledAt: hoursFromNow(3),
          status: "scheduled",
          createdAt: now
        },
        {
          agentId: allAgents[1].id,
          therapyId: allTherapies[1].id,
          scheduledAt: daysFromNow(7),
          status: "scheduled",
          createdAt: now
        }
      ])
      .run();
    result.appointmentsInserted = 2;
  }

  return result;
}
