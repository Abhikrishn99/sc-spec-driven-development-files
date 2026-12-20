import Link from "next/link";
import { db } from "../../../src/db/client";
import { activeOnly } from "../../../src/db/filters";
import { agents, therapies } from "../../../src/db/schema";
import { readFormState } from "../../../src/lib/form-state";
import { createAppointment } from "./actions";

export const dynamic = "force-dynamic";

export type NewAppointmentPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewAppointmentPage({
  searchParams
}: NewAppointmentPageProps) {
  const { errors, values } = readFormState(await searchParams);
  const agentRows = db
    .select({ id: agents.id, name: agents.name })
    .from(agents)
    .where(activeOnly(agents.deletedAt))
    .orderBy(agents.name)
    .all();
  const therapyRows = db
    .select({ id: therapies.id, name: therapies.name })
    .from(therapies)
    .where(activeOnly(therapies.deletedAt))
    .orderBy(therapies.name)
    .all();

  if (agentRows.length === 0 || therapyRows.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
        <p className="text-sm uppercase tracking-widest text-neutral-500">
          Front desk
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
          Schedule an appointment
        </h1>
        <p className="mt-6 text-neutral-700">
          Before the clinic can schedule anyone, it needs at least one{" "}
          <Link
            href="/agents/new"
            className="underline decoration-brand-orange underline-offset-4"
          >
            agent
          </Link>{" "}
          and one{" "}
          <Link
            href="/therapies/new"
            className="underline decoration-brand-orange underline-offset-4"
          >
            therapy
          </Link>{" "}
          on file.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Front desk
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        Schedule an appointment
      </h1>
      <p className="mt-3 text-neutral-700">
        Pick an agent, a therapy, and a time the clinic can commit to.
      </p>

      <form action={createAppointment} className="mt-10 space-y-6" noValidate>
        <label className="block">
          <span className="block text-sm font-medium text-brand-black">
            Agent
          </span>
          <select
            name="agentId"
            defaultValue={values.agentId ?? ""}
            required
            className={`mt-1 block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
              errors.agentId ? "border-brand-orange" : "border-neutral-300"
            } focus:border-brand-orange focus:outline-none`}
          >
            <option value="" disabled>
              Pick an agent…
            </option>
            {agentRows.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          {errors.agentId ? (
            <span className="mt-1 block text-sm text-brand-orange">
              {errors.agentId}
            </span>
          ) : null}
        </label>

        <label className="block">
          <span className="block text-sm font-medium text-brand-black">
            Therapy
          </span>
          <select
            name="therapyId"
            defaultValue={values.therapyId ?? ""}
            required
            className={`mt-1 block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
              errors.therapyId ? "border-brand-orange" : "border-neutral-300"
            } focus:border-brand-orange focus:outline-none`}
          >
            <option value="" disabled>
              Pick a therapy…
            </option>
            {therapyRows.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          {errors.therapyId ? (
            <span className="mt-1 block text-sm text-brand-orange">
              {errors.therapyId}
            </span>
          ) : null}
        </label>

        <label className="block">
          <span className="block text-sm font-medium text-brand-black">
            When
          </span>
          <input
            type="datetime-local"
            name="scheduledAt"
            defaultValue={values.scheduledAt ?? ""}
            required
            className={`mt-1 block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
              errors.scheduledAt ? "border-brand-orange" : "border-neutral-300"
            } focus:border-brand-orange focus:outline-none`}
          />
          {errors.scheduledAt ? (
            <span className="mt-1 block text-sm text-brand-orange">
              {errors.scheduledAt}
            </span>
          ) : null}
        </label>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            className="rounded-sm border border-brand-orange bg-brand-orange px-4 py-2 text-sm font-medium text-white"
          >
            Put on the calendar
          </button>
          <Link
            href="/appointments"
            className="text-sm text-neutral-600 hover:text-brand-black"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
