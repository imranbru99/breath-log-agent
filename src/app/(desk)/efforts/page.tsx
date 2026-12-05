import { PageIntro } from "@/components/bits";
import { ReadingTable } from "@/components/reading-table";
import { readingWhere } from "@/lib/access";
import { EFFORTS } from "@/lib/efforts";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Efforts" };

export default async function EffortsPage() {
  const user = await requireUser();
  const rows = await prisma.reading.findMany({
    where: readingWhere(user),
    include: { user: { select: { name: true, email: true } } },
    orderBy: { recordedAt: "desc" },
  });
  return (
    <>
      <PageIntro kicker="Efforts" title="The same slip, by session" lede="Dawn, day, dusk, and extra. The band rules do not change with the session." />
      {EFFORTS.map((effort) => {
        const group = rows.filter((row) => row.effort === effort.key);
        return (
          <section key={effort.key} style={{ marginBottom: "1.4rem" }}>
            <h2>{effort.label}</h2>
            <p className="muted">{effort.hint}</p>
            <ReadingTable rows={group} basePath="/readings" showPerson={user.role !== "USER"} />
          </section>
        );
      })}
    </>
  );
}
