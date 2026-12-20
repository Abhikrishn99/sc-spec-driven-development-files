import { desc, isNotNull } from "drizzle-orm";
import Link from "next/link";
import { db } from "../../src/db/client";
import { activeOnly } from "../../src/db/filters";
import { agents } from "../../src/db/schema";

export const dynamic = "force-dynamic";

export type AgentsPageProps = {
  searchParams: Promise<{ deleted?: string | string[] }>;
};

export default async function AgentsPage({ searchParams }: AgentsPageProps) {
  const sp = await searchParams;
  const showingShelf = sp.deleted === "1";
  const rows = db
    .select()
    .from(agents)
    .where(
      showingShelf ? isNotNull(agents.deletedAt) : activeOnly(agents.deletedAt)
    )
    .orderBy(desc(agents.createdAt))
    .all();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        {showingShelf ? "On the shelf" : "Patients on file"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        {showingShelf ? "The shelf — Agents" : "Agents"}
      </h1>
      <p className="mt-3 text-neutral-700">
        {showingShelf
          ? "Retired patients. Reinstate any who need to come back."
          : "The clinic\u2019s current caseload, newest intake first."}
      </p>

      <p className="mt-4 text-sm">
        <Link
          href={showingShelf ? "/agents" : "/agents?deleted=1"}
          className="underline decoration-brand-orange underline-offset-4"
        >
          {showingShelf ? "Back to current" : "On the shelf"}
        </Link>
      </p>

      {rows.length === 0 ? (
        <div className="mt-10 rounded-sm border border-neutral-200 bg-neutral-50 p-6 text-neutral-700">
          {showingShelf ? (
            "Nothing retired. Everyone is in care."
          ) : (
            <>
              The waiting room is empty.{" "}
              <Link
                href="/agents/new"
                className="underline decoration-brand-orange decoration-2 underline-offset-4"
              >
                File the first agent.
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="mt-10 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-widest text-neutral-500">
                <th className="py-2 pr-4 font-normal">Name</th>
                <th className="py-2 pr-4 font-normal">Model</th>
                <th className="py-2 font-normal">Admitted</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-neutral-100 last:border-b-0"
                >
                  <td className="py-2 pr-4">
                    <Link
                      href={`/agents/${row.id}`}
                      className="font-medium text-brand-black underline decoration-neutral-300 decoration-1 underline-offset-4 hover:decoration-brand-orange"
                    >
                      {row.name}
                    </Link>
                  </td>
                  <td className="py-2 pr-4 text-neutral-600">{row.model}</td>
                  <td className="py-2 text-neutral-500">
                    {row.createdAt.toISOString().slice(0, 10)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-8">
        <Link
          href="/agents/new"
          className="inline-block rounded-sm border border-brand-orange px-4 py-2 text-sm font-medium text-brand-black hover:bg-brand-orange hover:text-white"
        >
          File a new agent
        </Link>
      </div>
    </div>
  );
}
