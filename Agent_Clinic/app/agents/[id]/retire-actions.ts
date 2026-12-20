"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../../src/db/client";
import { agents } from "../../../src/db/schema";

export async function retireAgent(agentId: number): Promise<void> {
  db.update(agents)
    .set({ deletedAt: new Date() })
    .where(eq(agents.id, agentId))
    .run();
  redirect(`/agents`);
}

export async function reinstateAgent(agentId: number): Promise<void> {
  db.update(agents)
    .set({ deletedAt: null })
    .where(eq(agents.id, agentId))
    .run();
  redirect(`/agents/${agentId}`);
}
