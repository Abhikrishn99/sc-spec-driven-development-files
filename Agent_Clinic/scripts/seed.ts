import { sqlite } from "../src/db/client";
import { seedClinic, seedFixture } from "../src/db/seeder";

const clinic = seedClinic(sqlite);
console.log(
  clinic.inserted
    ? "[seed] inserted one clinic_info row"
    : "[seed] clinic_info already has rows — nothing to do"
);

const fixture = seedFixture(sqlite);
const parts: string[] = [];
if (fixture.agentsInserted) parts.push(`${fixture.agentsInserted} agents`);
if (fixture.ailmentsInserted) parts.push(`${fixture.ailmentsInserted} ailments`);
if (fixture.therapiesInserted)
  parts.push(`${fixture.therapiesInserted} therapies`);
if (fixture.linksInserted) parts.push(`${fixture.linksInserted} links`);
if (fixture.appointmentsInserted)
  parts.push(`${fixture.appointmentsInserted} appointments`);
console.log(
  parts.length > 0
    ? `[seed] fixture inserted ${parts.join(", ")}`
    : "[seed] fixture already present — nothing to do"
);
