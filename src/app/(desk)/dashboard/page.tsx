import Link from "next/link";
import { BandPill, CareCall, PageIntro } from "@/components/bits";
import { ReadingTable } from "@/components/reading-table";
import { prisma } from "@/lib/db";
import { dayWindow, formatWhen } from "@/lib/format";
import { bandEnabled } from "@/lib/settings";
import { seekCare } from "@/lib/bands";
import { requireUser } from "@/server/session";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const window = dayWindow();
  const [profile, latest, todayLatest, counts, recent, enabled] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.reading.findFirst({ where: { userId: user.id }, orderBy: { recordedAt: "desc" } }),
    prisma.reading.findFirst({
      where: { userId: user.id, recordedAt: { gte: window.from, lt: window.to } },
      orderBy: { recordedAt: "desc" },
    }),
    prisma.reading.groupBy({ by: ["band"], where: { userId: user.id }, _count: { _all: true } }),
    prisma.reading.findMany({
      where: { userId: user.id },
      orderBy: { recordedAt: "desc" },
      take: 5,
      include: { user: { select: { name: true, email: true } } },
    }),
    bandEnabled(),
  ]);
  const tally = Object.fromEntries(counts.map((row) => [row.band, row._count._all]));

  return (
    <>
      <PageIntro
        kicker={user.name}
        title="Your slip"
        lede="The personal best you set, the latest number, and whether today is under 50 percent."
      />
      <CareCall show={Boolean(todayLatest && seekCare(todayLatest.percent))} />
      <div className="stats">
        <div className="stat">
          <span className="muted">Personal best</span>
          <b>{profile?.personalBest || "—"}</b>
        </div>
        <div className="stat">
          <span className="muted">Steady</span>
          <b>{tally.steady || 0}</b>
        </div>
        <div className="stat">
          <span className="muted">Slip</span>
          <b>{tally.slip || 0}</b>
        </div>
        <div className="stat">
          <span className="muted">Care</span>
          <b>{tally.care || 0}</b>
        </div>
      </div>
      <p>
        {latest ? (
          <>
            Latest number {latest.value} on {formatWhen(latest.recordedAt)} is {latest.percent}%{" "}
            <BandPill band={latest.band} />.
          </>
        ) : (
          "No number logged yet."
        )}
      </p>
      <p className="muted">Band jobs are {enabled ? "on" : "off"}. The flag is bandEnabled.</p>
      <p>
        <Link className="btn" href="/readings/new">
          Log a number
        </Link>{" "}
        <Link className="btn btn-ghost" href="/today">
          Open today
        </Link>
      </p>
      <ReadingTable rows={recent} basePath="/readings" />
    </>
  );
}
