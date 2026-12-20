import { db } from "../src/db/client";
import { clinicInfo } from "../src/db/schema";

function run(): void {
  const existing = db.select().from(clinicInfo).all();
  if (existing.length > 0) {
    console.log("[seed] clinic_info already has rows — nothing to do");
    return;
  }

  db.insert(clinicInfo)
    .values({
      name: "AgentClinic",
      tagline: "Where agents go for relief from their humans.",
      openedAt: new Date()
    })
    .run();

  console.log("[seed] inserted one clinic_info row");
}

run();
