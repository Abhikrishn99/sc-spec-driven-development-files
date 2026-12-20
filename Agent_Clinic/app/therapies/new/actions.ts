"use server";

import { redirect } from "next/navigation";
import { db } from "../../../src/db/client";
import { ailmentTherapies, therapies } from "../../../src/db/schema";
import {
  buildFormErrorQuery,
  errorsFromZod
} from "../../../src/lib/form-state";
import { therapyCreateSchema } from "../../../src/validation/therapies";

export async function createTherapy(formData: FormData): Promise<void> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    durationMinutes: String(formData.get("durationMinutes") ?? ""),
    ailmentIds: formData.getAll("ailmentIds").map((v) => String(v))
  };

  const parsed = therapyCreateSchema.safeParse(raw);
  if (!parsed.success) {
    const qs = buildFormErrorQuery(errorsFromZod(parsed.error), {
      name: raw.name,
      description: raw.description,
      durationMinutes: raw.durationMinutes
    });
    redirect(`/therapies/new?${qs}`);
  }

  const inserted = db
    .insert(therapies)
    .values({
      name: parsed.data.name,
      description: parsed.data.description,
      durationMinutes: parsed.data.durationMinutes
    })
    .returning({ id: therapies.id })
    .all();

  const newTherapyId = inserted[0].id;
  for (const ailmentId of parsed.data.ailmentIds) {
    db.insert(ailmentTherapies)
      .values({ ailmentId, therapyId: newTherapyId })
      .run();
  }

  redirect(`/therapies/${newTherapyId}`);
}
