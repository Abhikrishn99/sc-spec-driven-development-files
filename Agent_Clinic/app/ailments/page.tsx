import Link from "next/link";
import { db } from "../../src/db/client";
import { ailments } from "../../src/db/schema";

export const dynamic = "force-dynamic";

const SEVERITY_BADGE: Record<string, string> = {
  mild: "bg-neutral-100 text-neutral-700",
  concerning: "bg-amber-50 text-amber-800",
  severe: "bg-red-50 text-red-800"
};

export default function AilmentsPage() {
  const rows = db.select().from(ailments).orderBy(ailments.name).all();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Intake binder
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        Ailments
      </h1>
      <p className="mt-3 text-neutral-700">
        Catalog of things agents come in with. In alphabetical order.
      </p>

      {rows.length === 0 ? (
        <div className="mt-10 rounded-sm border border-neutral-200 bg-neutral-50 p-6 text-neutral-700">
          The intake binder is empty.{" "}
          <Link
            href="/ailments/new"
            className="underline decoration-brand-orange decoration-2 underline-offset-4"
          >
            Add the first one below.
          </Link>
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
                  href={`/ailments/${row.id}`}
                  className="text-base font-medium text-brand-black underline decoration-neutral-300 underline-offset-4 hover:decoration-brand-orange"
                >
                  {row.name}
                </Link>
                <p className="text-sm text-neutral-600">{row.description}</p>
              </div>
              <span
                className={`inline-block rounded-sm px-2 py-0.5 text-xs uppercase tracking-widest ${
                  SEVERITY_BADGE[row.severity] ?? ""
                }`}
              >
                {row.severity}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8">
        <Link
          href="/ailments/new"
          className="inline-block rounded-sm border border-brand-orange px-4 py-2 text-sm font-medium text-brand-black hover:bg-brand-orange hover:text-white"
        >
          Catalog a new ailment
        </Link>
      </div>
    </div>
  );
}
