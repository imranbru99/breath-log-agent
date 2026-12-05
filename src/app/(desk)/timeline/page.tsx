import Link from "next/link";
import { BandPill, PageIntro } from "@/components/bits";
import { readingWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDay, formatClock } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Timeline" };

export default async function TimelinePage() {
  const user = await requireUser();
  const rows = await prisma.reading.findMany({
    where: readingWhere(user),
    include: { user: { select: { name: true } } },
    orderBy: { recordedAt: "desc" },
  });
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = formatDay(row.recordedAt);
    const list = groups.get(key) || [];
    list.push(row);
    groups.set(key, list);
  }

  return (
    <>
      <PageIntro kicker="Timeline" title="Days on the slip" lede="Numbers grouped by the local calendar day." />
      {[...groups.entries()].map(([day, list]) => (
        <section key={day} style={{ marginBottom: "1.2rem" }}>
          <h2>{day}</h2>
          <ul>
            {list.map((row) => (
              <li key={row.id}>
                <Link href={`/readings/${row.id}`}>
                  {formatClock(row.recordedAt)} · {row.value} · {row.percent}%
                </Link>{" "}
                <BandPill band={row.band} />
                {user.role !== "USER" ? <span className="muted"> · {row.user.name}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {rows.length === 0 ? <p className="muted">The timeline is empty.</p> : null}
    </>
  );
}
