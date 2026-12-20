"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../../src/db/client";
import { ailments } from "../../../src/db/schema";

export async function retireAilment(ailmentId: number): Promise<void> {
  db.update(ailments)
    .set({ deletedAt: new Date() })
    .where(eq(ailments.id, ailmentId))
    .run();
  redirect(`/ailments`);
}

export async function reinstateAilment(ailmentId: number): Promise<void> {
  db.update(ailments)
    .set({ deletedAt: null })
    .where(eq(ailments.id, ailmentId))
    .run();
  redirect(`/ailments/${ailmentId}`);
}
