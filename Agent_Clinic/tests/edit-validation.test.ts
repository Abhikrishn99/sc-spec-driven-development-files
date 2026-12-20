import { describe, expect, it } from "vitest";
import { agentCreateSchema } from "../src/validation/agents";

// Edit routes reuse the create Zod schemas. This test confirms the shape is
// right for edit submissions (notably: blank intakeNotes still normalizes to
// null, and whitespace is still trimmed on identifiers).
describe("edit reuses the create schema", () => {
  it("accepts a well-formed edit payload", () => {
    const r = agentCreateSchema.safeParse({
      name: "  New Name  ",
      model: " claude-ish ",
      intakeNotes: ""
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.name).toBe("New Name");
      expect(r.data.model).toBe("claude-ish");
      expect(r.data.intakeNotes).toBeNull();
    }
  });

  it("rejects a blank name on edit with the same message as create", () => {
    const r = agentCreateSchema.safeParse({
      name: "   ",
      model: "m",
      intakeNotes: ""
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const msg = r.error.issues.find((i) => i.path[0] === "name")?.message;
      expect(msg).toBe("An agent needs a name.");
    }
  });
});
