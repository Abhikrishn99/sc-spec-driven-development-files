import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../src/db/client";
import {
  ailmentTherapies,
  ailments,
  therapies
} from "../../../src/db/schema";

export const dynamic = "force-dynamic";

export type AilmentDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AilmentDetailPage({
  params
}: AilmentDetailPageProps) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const ailment = db.select().from(ailments).where(eq(ailments.id, id)).get();
  if (!ailment) notFound();

  const recommended = db
    .select({
      id: therapies.id,
      name: therapies.name,
      durationMinutes: therapies.durationMinutes
    })
    .from(ailmentTherapies)
    .innerJoin(therapies, eq(therapies.id, ailmentTherapies.therapyId))
    .where(eq(ailmentTherapies.ailmentId, id))
    .orderBy(therapies.name)
    .all();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Intake binder entry
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        {ailment.name}
      </h1>
      <p className="mt-3 text-xs uppercase tracking-widest text-neutral-500">
        Severity · {ailment.severity}
      </p>
      <p className="mt-6 whitespace-pre-wrap text-neutral-800">
        {ailment.description}
      </p>

      <section className="mt-10 border-t border-brand-orange pt-6">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
          Recommended therapies
        </h2>
        {recommended.length === 0 ? (
          <p className="mt-3 text-neutral-600">
            Nothing recommended yet. The clinic is open to ideas.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-neutral-200 text-sm">
            {recommended.map((t) => (
              <li
                key={t.id}
                className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <Link
                  href={`/therapies/${t.id}`}
                  className="text-brand-black underline decoration-neutral-300 underline-offset-4 hover:decoration-brand-orange"
                >
                  {t.name}
                </Link>
                <span className="text-xs uppercase tracking-widest text-neutral-500">
                  {t.durationMinutes} min
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-10">
        <Link
          href="/ailments"
          className="text-sm text-neutral-600 hover:text-brand-black"
        >
          ← Back to ailments
        </Link>
      </div>
    </div>
  );
}
