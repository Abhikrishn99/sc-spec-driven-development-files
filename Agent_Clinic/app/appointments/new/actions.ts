"use server";

import { redirect } from "next/navigation";
import { db } from "../../../src/db/client";
import { appointments } from "../../../src/db/schema";
import {
  buildFormErrorQuery,
  errorsFromZod
} from "../../../src/lib/form-state";
import { appointmentCreateSchema } from "../../../src/validation/appointments";

export async function createAppointment(formData: FormData): Promise<void> {
  const raw = {
    agentId: String(formData.get("agentId") ?? ""),
    therapyId: String(formData.get("therapyId") ?? ""),
    scheduledAt: String(formData.get("scheduledAt") ?? "")
  };

  const parsed = appointmentCreateSchema.safeParse(raw);
  if (!parsed.success) {
    const qs = buildFormErrorQuery(errorsFromZod(parsed.error), raw);
    redirect(`/appointments/new?${qs}`);
  }

  db.insert(appointments)
    .values({
      agentId: parsed.data.agentId,
      therapyId: parsed.data.therapyId,
      scheduledAt: parsed.data.scheduledAt,
      status: "scheduled",
      createdAt: new Date()
    })
    .run();

  redirect(`/appointments?tab=upcoming`);
}
