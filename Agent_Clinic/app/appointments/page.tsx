import { and, asc, desc, eq, gte, lt } from "drizzle-orm";
import Link from "next/link";
import { db } from "../../src/db/client";
import { agents, appointments, therapies } from "../../src/db/schema";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "today", label: "Today" },
  { key: "past", label: "Past" }
] as const;

type TabKey = (typeof TABS)[number]["key"];

export type AppointmentsPageProps = {
  searchParams: Promise<{ tab?: string | string[] }>;
};

export default async function AppointmentsPage({
  searchParams
}: AppointmentsPageProps) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.tab) ? sp.tab[0] : sp.tab;
  const tab: TabKey =
    raw === "today" || raw === "past" || raw === "upcoming" ? raw : "upcoming";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfTomorrow = new Date(
    startOfToday.getTime() + 24 * 60 * 60 * 1000
  );

  const base = db
    .select({
      id: appointments.id,
      scheduledAt: appointments.scheduledAt,
      status: appointments.status,
      agentId: agents.id,
      agentName: agents.name,
      therapyId: therapies.id,
      therapyName: therapies.name,
      therapyDuration: therapies.durationMinutes
    })
    .from(appointments)
    .innerJoin(agents, eq(agents.id, appointments.agentId))
    .innerJoin(therapies, eq(therapies.id, appointments.therapyId));

  const rows =
    tab === "today"
      ? base
          .where(
            and(
              gte(appointments.scheduledAt, startOfToday),
              lt(appointments.scheduledAt, startOfTomorrow)
            )
          )
          .orderBy(asc(appointments.scheduledAt))
          .all()
      : tab === "past"
        ? base
            .where(lt(appointments.scheduledAt, startOfToday))
            .orderBy(desc(appointments.scheduledAt))
            .all()
        : base
            .where(gte(appointments.scheduledAt, startOfTomorrow))
            .orderBy(asc(appointments.scheduledAt))
            .all();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Front desk
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        Appointments
      </h1>
      <p className="mt-3 text-neutral-700">
        Who the clinic is seeing, and when.
      </p>

      <nav
        className="mt-8 flex flex-wrap gap-2 border-b border-neutral-200"
        aria-label="Appointment filter"
      >
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <Link
              key={t.key}
              href={`/appointments?tab=${t.key}`}
              className={`-mb-px border-b-2 px-3 py-2 text-sm ${
                active
                  ? "border-brand-orange font-medium text-brand-black"
                  : "border-transparent text-neutral-600 hover:text-brand-black"
              }`}
              aria-current={active ? "page" : undefined}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      {rows.length === 0 ? (
        <div className="mt-8 rounded-sm border border-neutral-200 bg-neutral-50 p-6 text-neutral-700">
          {tab === "today"
            ? "Nothing on the schedule today."
            : tab === "past"
              ? "No past appointments yet."
              : "The upcoming schedule is empty. The clinic is open to bookings."}
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-neutral-200">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between"
            >
              <div>
                <p className="text-sm text-neutral-500">
                  <Link
                    href={`/appointments/${row.id}`}
                    className="underline decoration-neutral-300 underline-offset-4 hover:decoration-brand-orange"
                  >
                    {formatWhen(row.scheduledAt)} · {row.therapyDuration} min
                  </Link>
                </p>
                <p className="text-base text-brand-black">
                  <Link
                    href={`/agents/${row.agentId}`}
                    className="font-medium underline decoration-neutral-300 underline-offset-4 hover:decoration-brand-orange"
                  >
                    {row.agentName}
                  </Link>
                  <span className="text-neutral-500"> · </span>
                  <Link
                    href={`/therapies/${row.therapyId}`}
                    className="underline decoration-neutral-300 underline-offset-4 hover:decoration-brand-orange"
                  >
                    {row.therapyName}
                  </Link>
                </p>
              </div>
              <span className="text-xs uppercase tracking-widest text-neutral-500">
                {row.status}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10">
        <Link
          href="/appointments/new"
          className="inline-block rounded-sm border border-brand-orange px-4 py-2 text-sm font-medium text-brand-black hover:bg-brand-orange hover:text-white"
        >
          Schedule an appointment
        </Link>
      </div>
    </div>
  );
}

function formatWhen(d: Date): string {
  return d.toISOString().replace("T", " ").slice(0, 16);
}
