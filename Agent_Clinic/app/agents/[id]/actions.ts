"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../../src/db/client";
import { agentAilments } from "../../../src/db/schema";
import {
  buildFormErrorQuery,
  errorsFromZod
} from "../../../src/lib/form-state";
import { reportAilmentSchema } from "../../../src/validation/agents";

export async function reportAilment(
  agentId: number,
  formData: FormData
): Promise<void> {
  const parsed = reportAilmentSchema.safeParse({
    ailmentId: formData.get("ailmentId")
  });

  if (!parsed.success) {
    const qs = buildFormErrorQuery(errorsFromZod(parsed.error));
    redirect(`/agents/${agentId}?${qs}`);
  }

  // Idempotent: composite PK (agent_id, ailment_id) means a repeat just gets
  // dropped. We check first so we can surface a friendly message either way.
  const existing = db
    .select()
    .from(agentAilments)
    .where(
      and(
        eq(agentAilments.agentId, agentId),
        eq(agentAilments.ailmentId, parsed.data.ailmentId)
      )
    )
    .get();

  if (!existing) {
    db.insert(agentAilments)
      .values({
        agentId,
        ailmentId: parsed.data.ailmentId,
        reportedAt: new Date()
      })
      .run();
  }

  redirect(`/agents/${agentId}`);
}
