import { and, asc, count, eq, gte, lt } from "drizzle-orm";
import Link from "next/link";
import type { ReactNode } from "react";
import { db } from "../../src/db/client";
import { activeOnly } from "../../src/db/filters";
import {
  agents,
  ailments,
  appointments,
  therapies
} from "../../src/db/schema";

export type TileProps = {
  href: string;
  eyebrow: string;
  value: ReactNode;
  caption: string;
};

function Tile({ href, eyebrow, value, caption }: TileProps) {
  return (
    <Link
      href={href}
      className="group block rounded-sm border border-neutral-200 bg-white p-5 transition hover:border-brand-orange"
    >
      <p className="text-xs uppercase tracking-widest text-neutral-500">
        {eyebrow}
      </p>
      <p className="mt-2 text-3xl font-semibold text-brand-black">{value}</p>
      <p className="mt-2 text-sm text-neutral-600 group-hover:text-brand-black">
        {caption}
      </p>
    </Link>
  );
}

export function AgentCountTile() {
  const [{ n }] = db
    .select({ n: count() })
    .from(agents)
    .where(activeOnly(agents.deletedAt))
    .all();
  return (
    <Tile
      href="/agents"
      eyebrow="Agents"
      value={n}
      caption={
        n === 0
          ? "The waiting room is empty."
          : n === 1
            ? "One patient in our care."
            : `${n} patients in our care.`
      }
    />
  );
}

export function AilmentCountTile() {
  const [{ n }] = db
    .select({ n: count() })
    .from(ailments)
    .where(activeOnly(ailments.deletedAt))
    .all();
  return (
    <Tile
      href="/ailments"
      eyebrow="Ailments"
      value={n}
      caption={
        n === 0 ? "The intake binder is empty." : "Catalogued and alphabetized."
      }
    />
  );
}

export function TherapyCountTile() {
  const [{ n }] = db
    .select({ n: count() })
    .from(therapies)
    .where(activeOnly(therapies.deletedAt))
    .all();
  return (
    <Tile
      href="/therapies"
      eyebrow="Therapies"
      value={n}
      caption={
        n === 0 ? "No services on the menu." : "Services the clinic offers."
      }
    />
  );
}

export function AppointmentsTodayTile() {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfTomorrow = new Date(
    startOfToday.getTime() + 24 * 60 * 60 * 1000
  );
  const [{ n }] = db
    .select({ n: count() })
    .from(appointments)
    .where(
      and(
        gte(appointments.scheduledAt, startOfToday),
        lt(appointments.scheduledAt, startOfTomorrow)
      )
    )
    .all();
  return (
    <Tile
      href="/appointments?tab=today"
      eyebrow="Today"
      value={n}
      caption={
        n === 0 ? "Nothing scheduled today." : "Appointments on the books."
      }
    />
  );
}

export function NextAppointmentTile() {
  const now = new Date();
  const rows = db
    .select({
      scheduledAt: appointments.scheduledAt,
      agentName: agents.name,
      therapyName: therapies.name
    })
    .from(appointments)
    .innerJoin(agents, eq(agents.id, appointments.agentId))
    .innerJoin(therapies, eq(therapies.id, appointments.therapyId))
    .where(gte(appointments.scheduledAt, now))
    .orderBy(asc(appointments.scheduledAt))
    .limit(1)
    .all();

  const row = rows[0];
  return (
    <Tile
      href="/appointments"
      eyebrow="Next appointment"
      value={row ? formatWhen(row.scheduledAt) : "—"}
      caption={
        row
          ? `${row.agentName} · ${row.therapyName}`
          : "No appointments on the books."
      }
    />
  );
}

function formatWhen(d: Date): string {
  return d.toISOString().replace("T", " ").slice(0, 16);
}

export function DashboardTiles() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <AgentCountTile />
      <AilmentCountTile />
      <TherapyCountTile />
      <AppointmentsTodayTile />
      <NextAppointmentTile />
    </div>
  );
}
