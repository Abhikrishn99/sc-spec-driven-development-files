"use server";

import { redirect } from "next/navigation";
import { db } from "../../../src/db/client";
import { agents } from "../../../src/db/schema";
import {
  buildFormErrorQuery,
  errorsFromZod
} from "../../../src/lib/form-state";
import { agentCreateSchema } from "../../../src/validation/agents";

export async function createAgent(formData: FormData): Promise<void> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    model: String(formData.get("model") ?? ""),
    intakeNotes: String(formData.get("intakeNotes") ?? "")
  };

  const parsed = agentCreateSchema.safeParse(raw);
  if (!parsed.success) {
    const qs = buildFormErrorQuery(errorsFromZod(parsed.error), raw);
    redirect(`/agents/new?${qs}`);
  }

  const inserted = db
    .insert(agents)
    .values({
      name: parsed.data.name,
      model: parsed.data.model,
      intakeNotes: parsed.data.intakeNotes,
      createdAt: new Date()
    })
    .returning({ id: agents.id })
    .all();

  redirect(`/agents/${inserted[0].id}`);
}
