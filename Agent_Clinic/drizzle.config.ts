import type { Config } from "drizzle-kit";

export default {
  schema: "./src/db/schema.ts",
  out: "./migrations",
  dialect: "sqlite",
  dbCredentials: {
    url: process.env.AGENTCLINIC_DB ?? "./data/agentclinic.db"
  },
  strict: true,
  verbose: true
} satisfies Config;
