import Link from "next/link";
import { db } from "../../../src/db/client";
import { activeOnly } from "../../../src/db/filters";
import { ailments } from "../../../src/db/schema";
import { readFormState } from "../../../src/lib/form-state";
import { createTherapy } from "./actions";

export const dynamic = "force-dynamic";

export type NewTherapyPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewTherapyPage({
  searchParams
}: NewTherapyPageProps) {
  const { errors, values } = readFormState(await searchParams);
  const allAilments = db
    .select({ id: ailments.id, name: ailments.name })
    .from(ailments)
    .where(activeOnly(ailments.deletedAt))
    .orderBy(ailments.name)
    .all();

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Service catalog
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        Add a new therapy
      </h1>
      <p className="mt-3 text-neutral-700">
        Keep the name short. The description is what the clinic says out loud.
      </p>

      <form action={createTherapy} className="mt-10 space-y-6" noValidate>
        <label className="block">
          <span className="block text-sm font-medium text-brand-black">
            Name
          </span>
          <input
            name="name"
            defaultValue={values.name ?? ""}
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
            defaultValue={values.description ?? ""}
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
            defaultValue={values.durationMinutes ?? ""}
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
              Optional. Pick any ailments this therapy addresses.
            </span>
            <div className="mt-2 space-y-1">
              {allAilments.map((a) => (
                <label key={a.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="ailmentIds"
                    value={a.id}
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
            Add to catalog
          </button>
          <Link
            href="/therapies"
            className="text-sm text-neutral-600 hover:text-brand-black"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
