"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../../src/db/client";
import { therapies } from "../../../src/db/schema";

export async function retireTherapy(therapyId: number): Promise<void> {
  db.update(therapies)
    .set({ deletedAt: new Date() })
    .where(eq(therapies.id, therapyId))
    .run();
  redirect(`/therapies`);
}

export async function reinstateTherapy(therapyId: number): Promise<void> {
  db.update(therapies)
    .set({ deletedAt: null })
    .where(eq(therapies.id, therapyId))
    .run();
  redirect(`/therapies/${therapyId}`);
}
