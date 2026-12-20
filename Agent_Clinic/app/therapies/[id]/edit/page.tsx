import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../../src/db/client";
import { activeOnly } from "../../../../src/db/filters";
import {
  ailmentTherapies,
  ailments,
  therapies
} from "../../../../src/db/schema";
import { readFormState } from "../../../../src/lib/form-state";
import { updateTherapy } from "./actions";

export const dynamic = "force-dynamic";

export type EditTherapyPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditTherapyPage({
  params,
  searchParams
}: EditTherapyPageProps) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const therapy = db
    .select()
    .from(therapies)
    .where(eq(therapies.id, id))
    .get();
  if (!therapy || therapy.deletedAt !== null) notFound();

  const { errors, values } = readFormState(await searchParams);
  const action = updateTherapy.bind(null, id);

  const allAilments = db
    .select({ id: ailments.id, name: ailments.name })
    .from(ailments)
    .where(activeOnly(ailments.deletedAt))
    .orderBy(ailments.name)
    .all();

  const currentlyLinked = new Set(
    db
      .select({ ailmentId: ailmentTherapies.ailmentId })
      .from(ailmentTherapies)
      .where(eq(ailmentTherapies.therapyId, id))
      .all()
      .map((r) => r.ailmentId)
  );

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Updating the record
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        {therapy.name}
      </h1>

      <form action={action} className="mt-10 space-y-6" noValidate>
        <label className="block">
          <span className="block text-sm font-medium text-brand-black">
            Name
          </span>
          <input
            name="name"
            defaultValue={values.name ?? therapy.name}
            autoFocus
            required
            className={`mt-1 block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
              errors.name ? "border-brand-orange" : "border-neutral-300"
            } focus:border-brand-orange focus:outline-none`}
          />
          {errors.name ? (
            <span className="mt-1 block text-sm text-brand-orange">
              {errors.name}
            </span>
          ) : null}
        </label>

        <label className="block">
          <span className="block text-sm font-medium text-brand-black">
            Description
          </span>
          <textarea
            name="description"
            defaultValue={values.description ?? therapy.description}
            rows={4}
            required
            className={`mt-1 block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
              errors.description ? "border-brand-orange" : "border-neutral-300"
            } focus:border-brand-orange focus:outline-none`}
          />
          {errors.description ? (
            <span className="mt-1 block text-sm text-brand-orange">
              {errors.description}
            </span>
          ) : null}
        </label>

        <label className="block">
          <span className="block text-sm font-medium text-brand-black">
            Duration (minutes)
          </span>
          <input
            type="number"
            name="durationMinutes"
            defaultValue={values.durationMinutes ?? String(therapy.durationMinutes)}
            min={1}
            max={600}
            required
            className={`mt-1 block w-28 rounded-sm border bg-white px-3 py-2 text-sm ${
              errors.durationMinutes
                ? "border-brand-orange"
                : "border-neutral-300"
            } focus:border-brand-orange focus:outline-none`}
          />
          {errors.durationMinutes ? (
            <span className="mt-1 block text-sm text-brand-orange">
              {errors.durationMinutes}
            </span>
          ) : null}
        </label>

        {allAilments.length > 0 ? (
          <fieldset>
            <legend className="block text-sm font-medium text-brand-black">
              Recommended for
            </legend>
            <span className="block text-sm text-neutral-500">
              Rewrites the set — tick what should stay or be added, untick to
              drop.
            </span>
            <div className="mt-2 space-y-1">
              {allAilments.map((a) => (
                <label key={a.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="ailmentIds"
                    value={a.id}
                    defaultChecked={currentlyLinked.has(a.id)}
                  />
                  <span>{a.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            className="rounded-sm border border-brand-orange bg-brand-orange px-4 py-2 text-sm font-medium text-white"
          >
            Save the record
          </button>
          <Link
            href={`/therapies/${id}`}
            className="text-sm text-neutral-600 hover:text-brand-black"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
