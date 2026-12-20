import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import * as schema from "./schema";

const DB_FILE = process.env.AGENTCLINIC_DB ?? resolve(process.cwd(), "data", "agentclinic.db");

mkdirSync(dirname(DB_FILE), { recursive: true });

export const sqlite = new Database(DB_FILE);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

export const db = drizzle(sqlite, { schema });

export { schema };
export const dbFilePath = DB_FILE;
