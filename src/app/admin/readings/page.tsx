import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { ReadingTable } from "@/components/reading-table";
import { BANDS, isBand } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import type { Prisma } from "@prisma/client";

export const metadata = { title: "All numbers" };

export default async function AdminReadingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; band?: string }>;
}) {
  await requirePermission("readings.read.all");
  const query = await searchParams;
  const where: Prisma.ReadingWhereInput = {};
  if (query.band && isBand(query.band)) where.band = query.band;
  const rows = await prisma.reading.findMany({
    where,
    include: { user: { select: { name: true, email: true } } },
    orderBy: { recordedAt: "desc" },
  });
  return (
    <>
      <PageIntro kicker="Office" title="Every number" lede="Staff and admins with read-all can see each slip." />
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
        <button className="btn" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/admin/readings/new">
          Log for someone
        </Link>
      </form>
      <ReadingTable rows={rows} basePath="/admin/readings" showPerson />
    </>
  );
}
