import { isNotNull } from "drizzle-orm";
import Link from "next/link";
import { db } from "../../src/db/client";
import { activeOnly } from "../../src/db/filters";
import { therapies } from "../../src/db/schema";

export const dynamic = "force-dynamic";

export type TherapiesPageProps = {
  searchParams: Promise<{ deleted?: string | string[] }>;
};

export default async function TherapiesPage({
  searchParams
}: TherapiesPageProps) {
  const sp = await searchParams;
  const showingShelf = sp.deleted === "1";
  const rows = db
    .select()
    .from(therapies)
    .where(
      showingShelf
        ? isNotNull(therapies.deletedAt)
        : activeOnly(therapies.deletedAt)
    )
    .orderBy(therapies.name)
    .all();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        {showingShelf ? "On the shelf" : "Service catalog"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        {showingShelf ? "The shelf — Therapies" : "Therapies"}
      </h1>
      <p className="mt-3 text-neutral-700">
        {showingShelf
          ? "Retired services. Reinstate any to put them back on the menu."
          : "What the clinic offers. Durations are suggestions, not promises."}
      </p>

      <p className="mt-4 text-sm">
        <Link
          href={showingShelf ? "/therapies" : "/therapies?deleted=1"}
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
              No services on the menu yet.{" "}
              <Link
                href="/therapies/new"
                className="underline decoration-brand-orange decoration-2 underline-offset-4"
              >
                Add the first therapy.
              </Link>
            </>
          )}
        </div>
      ) : (
        <ul className="mt-10 divide-y divide-neutral-200">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between"
            >
              <div>
                <Link
                  href={`/therapies/${row.id}`}
                  className="text-base font-medium text-brand-black underline decoration-neutral-300 underline-offset-4 hover:decoration-brand-orange"
                >
                  {row.name}
                </Link>
                <p className="text-sm text-neutral-600">{row.description}</p>
              </div>
              <span className="text-xs uppercase tracking-widest text-neutral-500">
                {row.durationMinutes} min
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8">
        <Link
          href="/therapies/new"
          className="inline-block rounded-sm border border-brand-orange px-4 py-2 text-sm font-medium text-brand-black hover:bg-brand-orange hover:text-white"
        >
          Add a new therapy
        </Link>
      </div>
    </div>
  );
}
