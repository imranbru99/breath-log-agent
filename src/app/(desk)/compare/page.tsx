import Link from "next/link";
import { BandPill, PageIntro, PercentMeter } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Compare" };

export default async function ComparePage() {
  const user = await requireUser();
  const [profile, rows] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.reading.findMany({ where: { userId: user.id }, orderBy: { recordedAt: "desc" }, take: 30 }),
  ]);
  return (
    <>
      <PageIntro
        kicker="Compare"
        title={profile?.personalBest ? `Against ${profile.personalBest}` : "Set a best first"}
        lede="Each bar is the stored percent of your personal best. One hundred percent fills the bar. A number above the best still shows as full."
      />
      {!profile?.personalBest ? <p>Open the personal best page and type the best you want to keep.</p> : null}
      <div className="stack">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <p>
              <Link href={`/readings/${row.id}`}>{formatWhen(row.recordedAt)}</Link> · {row.value} · {row.percent}%{" "}
              <BandPill band={row.band} />
            </p>
            <PercentMeter percent={row.percent} />
          </article>
        ))}
        {rows.length === 0 ? <p className="muted">Nothing to compare yet.</p> : null}
      </div>
    </>
  );
}
