import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { ReadingTable } from "@/components/reading-table";
import { readingWhere } from "@/lib/access";
import { BANDS, isBand } from "@/lib/bands";
import { EFFORTS, isEffort } from "@/lib/efforts";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export const metadata = { title: "Numbers" };

export default async function ReadingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; band?: string; effort?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const where: Prisma.ReadingWhereInput = { ...readingWhere(user) };
  if (query.band && isBand(query.band)) where.band = query.band;
  if (query.effort && isEffort(query.effort)) where.effort = query.effort;
  const rows = await prisma.reading.findMany({
    where,
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ recordedAt: "desc" }, { createdAt: "desc" }],
  });

  return (
    <>
      <PageIntro kicker="Numbers" title="The slip" lede="Each row is a peak-flow number, a percent of the personal best, and a band." />
      <Flash saved={query.saved} />
      <form className="filters" method="get">
        <label>
          Band
          <select name="band" defaultValue={query.band || ""}>
            <option value="">Any</option>
            {BANDS.map((band) => (
              <option key={band.key} value={band.key}>
                {band.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Session
          <select name="effort" defaultValue={query.effort || ""}>
            <option value="">Any</option>
            {EFFORTS.map((effort) => (
              <option key={effort.key} value={effort.key}>
                {effort.label}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/readings/new">
          Log a number
        </Link>
      </form>
      <ReadingTable rows={rows} basePath="/readings" showPerson={user.role !== "USER"} />
    </>
  );
}
