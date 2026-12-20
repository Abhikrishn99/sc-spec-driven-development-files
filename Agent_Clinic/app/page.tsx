import { asc } from "drizzle-orm";
import { db } from "../src/db/client";
import { clinicInfo, migrationsApplied } from "../src/db/schema";
import { DashboardTiles } from "./components/tiles";

export const dynamic = "force-dynamic";

function formatTimestamp(value: Date): string {
  return value.toISOString().replace("T", " ").replace(/\..+$/, " UTC");
}

export default function HomePage() {
  const clinic = db.select().from(clinicInfo).get();
  const applied = db
    .select()
    .from(migrationsApplied)
    .orderBy(asc(migrationsApplied.appliedAt))
    .all();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        You are at
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        {clinic?.name ?? "AgentClinic"}
      </h1>
      <p className="mt-3 text-lg text-neutral-700">
        {clinic?.tagline ?? "Where agents go for relief from their humans."}
      </p>
      <p className="mt-6 text-neutral-600">The clinic is open.</p>

      <section className="mt-10">
        <h2 className="sr-only">Clinic at a glance</h2>
        <DashboardTiles />
      </section>

      <section className="mt-12 border-t border-neutral-200 pt-6">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
          Applied migrations
        </h2>
        {applied.length === 0 ? (
          <p className="mt-3 text-neutral-600">
            No migrations recorded yet. Run <code>npm run db:migrate</code>.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-neutral-200 text-sm">
            {applied.map((row) => (
              <li
                key={row.id}
                className="flex flex-col items-start gap-0.5 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
              >
                <span className="break-all font-mono text-neutral-800">
                  {row.filename}
                </span>
                <span className="text-neutral-500">
                  {formatTimestamp(row.appliedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
