"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { sqlite, db } from "../../../../src/db/client";
import {
  ailmentTherapies,
  therapies
} from "../../../../src/db/schema";
import {
  buildFormErrorQuery,
  errorsFromZod
} from "../../../../src/lib/form-state";
import { therapyCreateSchema } from "../../../../src/validation/therapies";

export async function updateTherapy(
  therapyId: number,
  formData: FormData
): Promise<void> {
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
    redirect(`/therapies/${therapyId}/edit?${qs}`);
  }

  // Rewriting the join set in one transaction — delete-all, insert-all. The
  // set is small and this is the simplest correct approach; join history is
  // not something the clinic tracks (it's mutable curation, not a record).
  const run = sqlite.transaction(() => {
    db.update(therapies)
      .set({
        name: parsed.data.name,
        description: parsed.data.description,
        durationMinutes: parsed.data.durationMinutes
      })
      .where(eq(therapies.id, therapyId))
      .run();

    db.delete(ailmentTherapies)
      .where(eq(ailmentTherapies.therapyId, therapyId))
      .run();

    for (const ailmentId of parsed.data.ailmentIds) {
      db.insert(ailmentTherapies)
        .values({ ailmentId, therapyId })
        .run();
    }
  });
  run();

  redirect(`/therapies/${therapyId}`);
}
