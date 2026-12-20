"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../../../src/db/client";
import { ailments } from "../../../../src/db/schema";
import {
  buildFormErrorQuery,
  errorsFromZod
} from "../../../../src/lib/form-state";
import { ailmentCreateSchema } from "../../../../src/validation/ailments";

export async function updateAilment(
  ailmentId: number,
  formData: FormData
): Promise<void> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    severity: String(formData.get("severity") ?? "")
  };

  const parsed = ailmentCreateSchema.safeParse(raw);
  if (!parsed.success) {
    const qs = buildFormErrorQuery(errorsFromZod(parsed.error), raw);
    redirect(`/ailments/${ailmentId}/edit?${qs}`);
  }

  db.update(ailments)
    .set({
      name: parsed.data.name,
      description: parsed.data.description,
      severity: parsed.data.severity
    })
    .where(eq(ailments.id, ailmentId))
    .run();

  redirect(`/ailments/${ailmentId}`);
}
