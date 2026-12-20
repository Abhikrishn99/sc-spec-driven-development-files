import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../../src/db/client";
import { agents } from "../../../../src/db/schema";
import { readFormState } from "../../../../src/lib/form-state";
import { updateAgent } from "./actions";

export const dynamic = "force-dynamic";

export type EditAgentPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditAgentPage({
  params,
  searchParams
}: EditAgentPageProps) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const agent = db.select().from(agents).where(eq(agents.id, id)).get();
  if (!agent) notFound();
  if (agent.deletedAt !== null) {
    // Retired rows can't be edited until reinstated.
    notFound();
  }

  const { errors, values } = readFormState(await searchParams);
  const action = updateAgent.bind(null, id);

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Updating the record
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        {agent.name}
      </h1>
      <p className="mt-3 text-neutral-700">
        Fix a typo. The clinic keeps the version on file.
      </p>

      <form action={action} className="mt-10 space-y-6" noValidate>
        <label className="block">
          <span className="block text-sm font-medium text-brand-black">Name</span>
          <input
            name="name"
            defaultValue={values.name ?? agent.name}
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
          <span className="block text-sm font-medium text-brand-black">Model</span>
          <input
            name="model"
            defaultValue={values.model ?? agent.model}
            required
            className={`mt-1 block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
              errors.model ? "border-brand-orange" : "border-neutral-300"
            } focus:border-brand-orange focus:outline-none`}
          />
          {errors.model ? (
            <span className="mt-1 block text-sm text-brand-orange">
              {errors.model}
            </span>
          ) : null}
        </label>

        <label className="block">
          <span className="block text-sm font-medium text-brand-black">
            Intake notes
          </span>
          <textarea
            name="intakeNotes"
            defaultValue={values.intakeNotes ?? agent.intakeNotes ?? ""}
            rows={4}
            className={`mt-1 block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
              errors.intakeNotes ? "border-brand-orange" : "border-neutral-300"
            } focus:border-brand-orange focus:outline-none`}
          />
          {errors.intakeNotes ? (
            <span className="mt-1 block text-sm text-brand-orange">
              {errors.intakeNotes}
            </span>
          ) : null}
        </label>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            className="rounded-sm border border-brand-orange bg-brand-orange px-4 py-2 text-sm font-medium text-white"
          >
            Save the record
          </button>
          <Link
            href={`/agents/${id}`}
            className="text-sm text-neutral-600 hover:text-brand-black"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
