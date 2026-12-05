import { CareCall, PageIntro } from "@/components/bits";
import { ReadingTable } from "@/components/reading-table";
import { readingWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Care" };

export default async function CarePage() {
  const user = await requireUser();
  const rows = await prisma.reading.findMany({
    where: { ...readingWhere(user), band: "care" },
    include: { user: { select: { name: true, email: true } } },
    orderBy: { recordedAt: "desc" },
  });
  return (
    <>
      <PageIntro
        kicker="Care"
        title="Numbers under 50 percent"
        lede="These rows are marked care because the stored percent is under 50 of the personal best."
      />
      <CareCall show={rows.length > 0} />
      <ReadingTable rows={rows} basePath="/readings" showPerson={user.role !== "USER"} />
    </>
  );
}
