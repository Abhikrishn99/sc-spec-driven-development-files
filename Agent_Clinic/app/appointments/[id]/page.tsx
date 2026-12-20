import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../src/db/client";
import {
  agents,
  appointments,
  therapies
} from "../../../src/db/schema";
import { markCancelled, markCompleted } from "./actions";

export const dynamic = "force-dynamic";

export type AppointmentDetailPageProps = {
  params: Promise<{ id: string }>;
};

function formatWhen(d: Date): string {
  return d.toISOString().replace("T", " ").slice(0, 16);
}

export default async function AppointmentDetailPage({
  params
}: AppointmentDetailPageProps) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [row] = db
    .select({
      id: appointments.id,
      scheduledAt: appointments.scheduledAt,
      status: appointments.status,
      createdAt: appointments.createdAt,
      agentId: agents.id,
      agentName: agents.name,
      therapyId: therapies.id,
      therapyName: therapies.name,
      therapyDuration: therapies.durationMinutes
    })
    .from(appointments)
    .innerJoin(agents, eq(agents.id, appointments.agentId))
    .innerJoin(therapies, eq(therapies.id, appointments.therapyId))
    .where(eq(appointments.id, id))
    .all();

  if (!row) notFound();

  const complete = markCompleted.bind(null, id);
  const cancel = markCancelled.bind(null, id);
  const terminal = row.status !== "scheduled";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Front desk
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        Appointment
      </h1>
      <p className="mt-3 text-neutral-700">
        {formatWhen(row.scheduledAt)} · {row.therapyDuration} min
      </p>

      <dl className="mt-10 divide-y divide-neutral-200 border-t border-neutral-200 text-sm">
        <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between">
          <dt className="text-xs uppercase tracking-widest text-neutral-500">
            Agent
          </dt>
          <dd>
            <Link
              href={`/agents/${row.agentId}`}
              className="text-brand-black underline decoration-neutral-300 underline-offset-4 hover:decoration-brand-orange"
            >
              {row.agentName}
            </Link>
          </dd>
        </div>
        <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between">
          <dt className="text-xs uppercase tracking-widest text-neutral-500">
            Therapy
          </dt>
          <dd>
            <Link
              href={`/therapies/${row.therapyId}`}
              className="text-brand-black underline decoration-neutral-300 underline-offset-4 hover:decoration-brand-orange"
            >
              {row.therapyName}
            </Link>
          </dd>
        </div>
        <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between">
          <dt className="text-xs uppercase tracking-widest text-neutral-500">
            Status
          </dt>
          <dd className="uppercase tracking-widest text-neutral-700">
            {row.status}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between">
          <dt className="text-xs uppercase tracking-widest text-neutral-500">
            Booked
          </dt>
          <dd className="text-neutral-700">{formatWhen(row.createdAt)}</dd>
        </div>
      </dl>

      {terminal ? (
        <p className="mt-10 text-sm text-neutral-600">
          This appointment is {row.status}. Terminal state — the clinic keeps
          the record as-is.
        </p>
      ) : (
        <section className="mt-10 border-t border-brand-orange pt-6">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
            Close out the appointment
          </h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <form action={complete}>
              <button
                type="submit"
                className="rounded-sm border border-brand-orange bg-brand-orange px-4 py-2 text-sm font-medium text-white"
              >
                Mark completed
              </button>
            </form>
            <form action={cancel}>
              <button
                type="submit"
                className="rounded-sm border border-brand-orange px-4 py-2 text-sm font-medium text-brand-black hover:bg-brand-orange hover:text-white"
              >
                Mark cancelled
              </button>
            </form>
          </div>
          <p className="mt-3 text-xs text-neutral-500">
            Both are terminal. The clinic doesn&apos;t un-complete or
            un-cancel; it books a new one.
          </p>
        </section>
      )}

      <div className="mt-10">
        <Link
          href="/appointments"
          className="text-sm text-neutral-600 hover:text-brand-black"
        >
          ← Back to appointments
        </Link>
      </div>
    </div>
  );
}
