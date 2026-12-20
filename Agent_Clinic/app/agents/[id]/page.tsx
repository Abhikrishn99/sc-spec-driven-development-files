import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../src/db/client";
import { activeOnly } from "../../../src/db/filters";
import {
  agentAilments,
  agents,
  ailments
} from "../../../src/db/schema";
import { readFormState } from "../../../src/lib/form-state";
import { reportAilment } from "./actions";
import { reinstateAgent, retireAgent } from "./retire-actions";

export const dynamic = "force-dynamic";

export type AgentDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AgentDetailPage({
  params,
  searchParams
}: AgentDetailPageProps) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const agent = db.select().from(agents).where(eq(agents.id, id)).get();
  if (!agent) notFound();

  const reported = db
    .select({
      id: ailments.id,
      name: ailments.name,
      severity: ailments.severity,
      reportedAt: agentAilments.reportedAt
    })
    .from(agentAilments)
    .innerJoin(ailments, eq(ailments.id, agentAilments.ailmentId))
    .where(eq(agentAilments.agentId, id))
    .orderBy(desc(agentAilments.reportedAt))
    .all();

  const reportedIds = new Set(reported.map((r) => r.id));
  const unreported = db
    .select({ id: ailments.id, name: ailments.name })
    .from(ailments)
    .where(activeOnly(ailments.deletedAt))
    .orderBy(ailments.name)
    .all()
    .filter((a) => !reportedIds.has(a.id));

  const { errors } = readFormState(await searchParams);
  const reportAction = reportAilment.bind(null, id);
  const retireAction = retireAgent.bind(null, id);
  const reinstateAction = reinstateAgent.bind(null, id);
  const retired = agent.deletedAt !== null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Patient record
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        {agent.name}
      </h1>
      <p className="mt-3 text-neutral-700">
        <span className="font-mono">{agent.model}</span>
        {" · admitted "}
        {agent.createdAt.toISOString().slice(0, 10)}
      </p>

      {retired ? (
        <p className="mt-4 inline-block rounded-sm border border-neutral-300 bg-neutral-50 px-3 py-1 text-xs uppercase tracking-widest text-neutral-600">
          On the shelf.
        </p>
      ) : (
        <p className="mt-4 text-sm">
          <Link
            href={`/agents/${id}/edit`}
            className="underline decoration-brand-orange underline-offset-4"
          >
            Edit this record
          </Link>
        </p>
      )}

      {agent.intakeNotes ? (
        <section className="mt-8 border-t border-neutral-200 pt-6">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
            Intake notes
          </h2>
          <p className="mt-3 whitespace-pre-wrap text-neutral-800">
            {agent.intakeNotes}
          </p>
        </section>
      ) : null}

      <section className="mt-10 border-t border-brand-orange pt-6">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
          Reported ailments
        </h2>
        {reported.length === 0 ? (
          <p className="mt-3 text-neutral-600">
            Nothing on the chart yet.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-neutral-200 text-sm">
            {reported.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <Link
                  href={`/ailments/${r.id}`}
                  className="text-brand-black underline decoration-neutral-300 underline-offset-4 hover:decoration-brand-orange"
                >
                  {r.name}
                </Link>
                <span className="text-xs uppercase tracking-widest text-neutral-500">
                  {r.severity} · {r.reportedAt.toISOString().slice(0, 10)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {!retired && unreported.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
            Report an ailment
          </h2>
          <form action={reportAction} className="mt-3 space-y-3" noValidate>
            <label className="block">
              <span className="sr-only">Ailment</span>
              <select
                name="ailmentId"
                defaultValue=""
                className={`block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
                  errors.ailmentId ? "border-brand-orange" : "border-neutral-300"
                } focus:border-brand-orange focus:outline-none`}
                required
              >
                <option value="" disabled>
                  Pick an ailment…
                </option>
                {unreported.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              {errors.ailmentId ? (
                <span className="mt-1 block text-sm text-brand-orange">
                  {errors.ailmentId}
                </span>
              ) : null}
            </label>
            <button
              type="submit"
              className="rounded-sm border border-brand-orange bg-brand-orange px-4 py-2 text-sm font-medium text-white"
            >
              File on the chart
            </button>
          </form>
        </section>
      ) : null}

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
              Brings the record back onto the caseload.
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
              Moves the record to the shelf. The clinic keeps it; it just stops
              appearing in day-to-day lists.
            </p>
          </form>
        )}
      </section>

      <div className="mt-10">
        <Link
          href="/agents"
          className="text-sm text-neutral-600 hover:text-brand-black"
        >
          ← Back to agents
        </Link>
      </div>
    </div>
  );
}
