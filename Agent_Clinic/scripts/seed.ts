import { sqlite } from "../src/db/client";
import { seedClinic } from "../src/db/seeder";

const result = seedClinic(sqlite);
console.log(
  result.inserted
    ? "[seed] inserted one clinic_info row"
    : "[seed] clinic_info already has rows — nothing to do"
);
