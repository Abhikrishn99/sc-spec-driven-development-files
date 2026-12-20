import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../src/db/client";
import {
  ailmentTherapies,
  ailments,
  therapies
} from "../../../src/db/schema";
import { reinstateTherapy, retireTherapy } from "./retire-actions";

export const dynamic = "force-dynamic";

export type TherapyDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function TherapyDetailPage({
  params
}: TherapyDetailPageProps) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const therapy = db.select().from(therapies).where(eq(therapies.id, id)).get();
  if (!therapy) notFound();

  const forAilments = db
    .select({ id: ailments.id, name: ailments.name, deletedAt: ailments.deletedAt })
    .from(ailmentTherapies)
    .innerJoin(ailments, eq(ailments.id, ailmentTherapies.ailmentId))
    .where(eq(ailmentTherapies.therapyId, id))
    .orderBy(ailments.name)
    .all()
    .filter((a) => a.deletedAt === null);

  const retired = therapy.deletedAt !== null;
  const retireAction = retireTherapy.bind(null, id);
  const reinstateAction = reinstateTherapy.bind(null, id);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Service catalog entry
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        {therapy.name}
      </h1>
      <p className="mt-3 text-xs uppercase tracking-widest text-neutral-500">
        {therapy.durationMinutes} minutes
      </p>

      {retired ? (
        <p className="mt-4 inline-block rounded-sm border border-neutral-300 bg-neutral-50 px-3 py-1 text-xs uppercase tracking-widest text-neutral-600">
          On the shelf.
        </p>
      ) : (
        <p className="mt-4 text-sm">
          <Link
            href={`/therapies/${id}/edit`}
            className="underline decoration-brand-orange underline-offset-4"
          >
            Edit this record
          </Link>
        </p>
      )}

      <p className="mt-6 whitespace-pre-wrap text-neutral-800">
        {therapy.description}
      </p>

      <section className="mt-10 border-t border-brand-orange pt-6">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
          Recommended for
        </h2>
        {forAilments.length === 0 ? (
          <p className="mt-3 text-neutral-600">
            Not yet associated with an ailment.
          </p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {forAilments.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/ailments/${a.id}`}
                  className="inline-block rounded-sm border border-neutral-200 px-2 py-0.5 text-neutral-800 hover:border-brand-orange"
                >
                  {a.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12 border-t border-neutral-200 pt-6">
        {retired ? (
          <form action={reinstateAction}>
            <button
              type="submit"
              className="rounded-sm border border-brand-orange px-4 py-2 text-sm font-medium text-brand-black hover:bg-brand-orange hover:text-white"
            >
              Reinstate
            </button>
            <p className="mt-2 text-xs text-neutral-500">
              Puts the therapy back on the service menu.
            </p>
          </form>
        ) : (
          <form action={retireAction}>
            <button
              type="submit"
              className="rounded-sm border border-brand-orange px-4 py-2 text-sm font-medium text-brand-black hover:bg-brand-orange hover:text-white"
            >
              Retire from the clinic
            </button>
            <p className="mt-2 text-xs text-neutral-500">
              The therapy stops showing on new bookings. Existing appointments
              still reference it on the record.
            </p>
          </form>
        )}
      </section>

      <div className="mt-10">
        <Link
          href="/therapies"
          className="text-sm text-neutral-600 hover:text-brand-black"
        >
          ← Back to therapies
        </Link>
      </div>
    </div>
  );
}
