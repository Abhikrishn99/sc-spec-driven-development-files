"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../../src/db/client";
import { appointments } from "../../../src/db/schema";

// Terminal states are terminal. Both actions no-op if the appointment is
// already in a non-scheduled state; the user simply sees the same detail
// page when they land back.
export async function markCompleted(appointmentId: number): Promise<void> {
  db.update(appointments)
    .set({ status: "completed" })
    .where(
      and(
        eq(appointments.id, appointmentId),
        eq(appointments.status, "scheduled")
      )
    )
    .run();
  redirect(`/appointments/${appointmentId}`);
}

export async function markCancelled(appointmentId: number): Promise<void> {
  db.update(appointments)
    .set({ status: "cancelled" })
    .where(
      and(
        eq(appointments.id, appointmentId),
        eq(appointments.status, "scheduled")
      )
    )
    .run();
  redirect(`/appointments/${appointmentId}`);
}
