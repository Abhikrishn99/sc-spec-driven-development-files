"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../../../src/db/client";
import { agents } from "../../../../src/db/schema";
import {
  buildFormErrorQuery,
  errorsFromZod
} from "../../../../src/lib/form-state";
import { agentCreateSchema } from "../../../../src/validation/agents";

export async function updateAgent(
  agentId: number,
  formData: FormData
): Promise<void> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    model: String(formData.get("model") ?? ""),
    intakeNotes: String(formData.get("intakeNotes") ?? "")
  };

  const parsed = agentCreateSchema.safeParse(raw);
  if (!parsed.success) {
    const qs = buildFormErrorQuery(errorsFromZod(parsed.error), raw);
    redirect(`/agents/${agentId}/edit?${qs}`);
  }

  db.update(agents)
    .set({
      name: parsed.data.name,
      model: parsed.data.model,
      intakeNotes: parsed.data.intakeNotes
    })
    .where(eq(agents.id, agentId))
    .run();

  redirect(`/agents/${agentId}`);
}
