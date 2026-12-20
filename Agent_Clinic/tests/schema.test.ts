import { describe, expect, it } from "vitest";
import { clinicInfo, migrationsApplied } from "../src/db/schema";

describe("db/schema", () => {
  it("exposes clinic_info with the documented columns", () => {
    const names = Object.keys(clinicInfo);
    for (const col of ["id", "name", "tagline", "openedAt"]) {
      expect(names).toContain(col);
    }
  });

  it("exposes __migrations with the documented columns", () => {
    const names = Object.keys(migrationsApplied);
    for (const col of ["id", "filename", "appliedAt"]) {
      expect(names).toContain(col);
    }
  });
});
