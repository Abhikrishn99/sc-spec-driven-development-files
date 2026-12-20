import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../../src/db/client";
import { ailments } from "../../../../src/db/schema";
import { readFormState } from "../../../../src/lib/form-state";
import { SEVERITIES } from "../../../../src/validation/ailments";
import { updateAilment } from "./actions";

export const dynamic = "force-dynamic";

export type EditAilmentPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditAilmentPage({
  params,
  searchParams
}: EditAilmentPageProps) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const ailment = db.select().from(ailments).where(eq(ailments.id, id)).get();
  if (!ailment || ailment.deletedAt !== null) notFound();

  const { errors, values } = readFormState(await searchParams);
  const action = updateAilment.bind(null, id);

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Updating the record
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        {ailment.name}
      </h1>

      <form action={action} className="mt-10 space-y-6" noValidate>
        <label className="block">
          <span className="block text-sm font-medium text-brand-black">
            Name
          </span>
          <input
            name="name"
            defaultValue={values.name ?? ailment.name}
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
            defaultValue={values.description ?? ailment.description}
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
                  defaultChecked={(values.severity ?? ailment.severity) === sev}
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
            Save the record
          </button>
          <Link
            href={`/ailments/${id}`}
            className="text-sm text-neutral-600 hover:text-brand-black"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
