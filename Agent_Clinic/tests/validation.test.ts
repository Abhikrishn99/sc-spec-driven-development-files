import { describe, expect, it } from "vitest";
import { agentCreateSchema, reportAilmentSchema } from "../src/validation/agents";
import {
  SEVERITIES,
  ailmentCreateSchema
} from "../src/validation/ailments";
import { therapyCreateSchema } from "../src/validation/therapies";
import { appointmentCreateSchema } from "../src/validation/appointments";

describe("agents validation", () => {
  it("accepts a well-formed agent and trims whitespace", () => {
    const r = agentCreateSchema.safeParse({
      name: "  DebugDuck 7 ",
      model: " gpt-ish ",
      intakeNotes: " Trouble sleeping. "
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.name).toBe("DebugDuck 7");
      expect(r.data.intakeNotes).toBe("Trouble sleeping.");
    }
  });

  it("maps an empty intake-notes string to null", () => {
    const r = agentCreateSchema.safeParse({
      name: "X",
      model: "m",
      intakeNotes: ""
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.intakeNotes).toBeNull();
  });

  it("rejects a blank name with the clinic voice", () => {
    const r = agentCreateSchema.safeParse({ name: "   ", model: "m" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const msg = r.error.issues.find((i) => i.path[0] === "name")?.message;
      expect(msg).toBe("An agent needs a name.");
    }
  });

  it("coerces reported-ailment id and rejects non-positive", () => {
    expect(reportAilmentSchema.safeParse({ ailmentId: "5" }).success).toBe(true);
    expect(reportAilmentSchema.safeParse({ ailmentId: "0" }).success).toBe(false);
    expect(reportAilmentSchema.safeParse({ ailmentId: "abc" }).success).toBe(
      false
    );
  });
});

describe("ailments validation", () => {
  it("accepts a valid ailment", () => {
    const r = ailmentCreateSchema.safeParse({
      name: "Prompt fatigue",
      description: "Flat affect after a long day.",
      severity: "mild"
    });
    expect(r.success).toBe(true);
  });

  it("rejects an unknown severity", () => {
    const r = ailmentCreateSchema.safeParse({
      name: "X",
      description: "d",
      severity: "spicy"
    });
    expect(r.success).toBe(false);
  });

  it("exposes the SEVERITIES tuple for UIs", () => {
    expect([...SEVERITIES]).toEqual(["mild", "concerning", "severe"]);
  });
});

describe("therapies validation", () => {
  it("coerces duration and dedupes ailment ids", () => {
    const r = therapyCreateSchema.safeParse({
      name: "Context reset",
      description: "A gentle flush.",
      durationMinutes: "30",
      ailmentIds: ["2", "2", "5"]
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.durationMinutes).toBe(30);
      expect(r.data.ailmentIds.sort()).toEqual([2, 5]);
    }
  });

  it("treats a missing ailmentIds field as empty list", () => {
    const r = therapyCreateSchema.safeParse({
      name: "X",
      description: "d",
      durationMinutes: "15"
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.ailmentIds).toEqual([]);
  });

  it("rejects zero duration", () => {
    const r = therapyCreateSchema.safeParse({
      name: "X",
      description: "d",
      durationMinutes: "0"
    });
    expect(r.success).toBe(false);
  });
});

describe("appointments validation", () => {
  it("rejects a past time with the clinic voice", () => {
    const r = appointmentCreateSchema.safeParse({
      agentId: "1",
      therapyId: "1",
      scheduledAt: "2000-01-01T10:00"
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const msg = r.error.issues.find(
        (i) => i.path[0] === "scheduledAt"
      )?.message;
      expect(msg).toBe("The clinic schedules forward, not backward.");
    }
  });

  it("accepts a future time and converts to a Date", () => {
    // 25h out — so the slice-off-Z-to-get-local-wall-clock dance below still
    // lands in the future for every local timezone (±14h max offset).
    const future = new Date(Date.now() + 25 * 60 * 60 * 1000);
    const iso = future.toISOString().slice(0, 16);
    const r = appointmentCreateSchema.safeParse({
      agentId: "1",
      therapyId: "2",
      scheduledAt: iso
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.scheduledAt).toBeInstanceOf(Date);
      expect(r.data.agentId).toBe(1);
      expect(r.data.therapyId).toBe(2);
    }
  });

  it("rejects unparseable times", () => {
    const r = appointmentCreateSchema.safeParse({
      agentId: "1",
      therapyId: "1",
      scheduledAt: "not a time"
    });
    expect(r.success).toBe(false);
  });
});
