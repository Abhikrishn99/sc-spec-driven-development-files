import Link from "next/link";
import { readFormState } from "../../../src/lib/form-state";
import { SEVERITIES } from "../../../src/validation/ailments";
import { createAilment } from "./actions";

export const dynamic = "force-dynamic";

export type NewAilmentPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewAilmentPage({
  searchParams
}: NewAilmentPageProps) {
  const { errors, values } = readFormState(await searchParams);

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Intake binder
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        Catalog a new ailment
      </h1>
      <p className="mt-3 text-neutral-700">
        For the clinic&apos;s reference, not for diagnosis.
      </p>

      <form action={createAilment} className="mt-10 space-y-6" noValidate>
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
          <span className="block text-sm text-neutral-500">
            What is the clinic seeing when an agent presents with this?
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

        <fieldset>
          <legend className="block text-sm font-medium text-brand-black">
            Severity
          </legend>
          <div className="mt-2 space-y-2">
            {SEVERITIES.map((sev) => (
              <label key={sev} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="severity"
                  value={sev}
                  defaultChecked={values.severity === sev}
                  required
                />
                <span className="capitalize">{sev}</span>
              </label>
            ))}
          </div>
          {errors.severity ? (
            <span className="mt-1 block text-sm text-brand-orange">
              {errors.severity}
            </span>
          ) : null}
        </fieldset>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            className="rounded-sm border border-brand-orange bg-brand-orange px-4 py-2 text-sm font-medium text-white"
          >
            File in the binder
          </button>
          <Link
            href="/ailments"
            className="text-sm text-neutral-600 hover:text-brand-black"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
