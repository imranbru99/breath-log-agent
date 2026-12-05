import Link from "next/link";
import { BandPill, CareCall, PageIntro, PercentMeter } from "@/components/bits";
import { seekCare } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { effortLabel } from "@/lib/efforts";
import { dayWindow, formatDay, formatClock } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Today" };

export default async function TodayPage() {
  const user = await requireUser();
  const window = dayWindow();
  const [profile, rows] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.reading.findMany({
      where: { userId: user.id, recordedAt: { gte: window.from, lt: window.to } },
      orderBy: { recordedAt: "desc" },
    }),
  ]);
  const latest = rows[0];
  const under = Boolean(latest && seekCare(latest.percent));

  return (
    <>
      <PageIntro
        kicker="Today"
        title={formatDay(window.from)}
        lede="Today's number is the latest blow whose clock time falls on this local day. It is compared with the personal best you set."
      />
      <CareCall show={under} />
      {latest ? (
        <article className="slip">
          <p className="kicker">{effortLabel(latest.effort)} · {formatClock(latest.recordedAt)}</p>
          <strong>{latest.value}</strong>
          <p>
            {latest.percent}% of personal best {profile?.personalBest || "—"} <BandPill band={latest.band} />
          </p>
          <PercentMeter percent={latest.percent} />
          {latest.note ? <p>{latest.note}</p> : null}
          <p>
            <Link href={`/readings/${latest.id}`}>Open this number</Link>
          </p>
        </article>
      ) : (
        <p className="muted">
          No blow logged today. <Link href="/readings/new">Log a number</Link>
          {profile?.personalBest ? "" : ", after you set a personal best"}.
        </p>
      )}
      {rows.length > 1 ? (
        <section style={{ marginTop: "1.2rem" }}>
          <h2>Earlier today</h2>
          <ul>
            {rows.slice(1).map((row) => (
              <li key={row.id}>
                <Link href={`/readings/${row.id}`}>
                  {formatClock(row.recordedAt)} · {row.value} · {row.percent}%
                </Link>
                {seekCare(row.percent) ? " · under 50 percent" : ""}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
