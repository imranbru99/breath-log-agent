import { PageIntro } from "@/components/bits";
import { ReadingTable } from "@/components/reading-table";
import { readingWhere } from "@/lib/access";
import { BANDS } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { bandEnabled, publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Bands" };

export default async function BandsPage() {
  const user = await requireUser();
  const [rows, enabled, brand] = await Promise.all([
    prisma.reading.findMany({
      where: readingWhere(user),
      include: { user: { select: { name: true, email: true } } },
      orderBy: { recordedAt: "desc" },
    }),
    bandEnabled(),
    publicBrand(),
  ]);
  return (
    <>
      <PageIntro
        kicker={brand.slipName}
        title="Bands on this slip"
        lede={`bandEnabled is ${enabled ? "on" : "off"}. When it is on, PEAK_BAND rewrites percent and band from the current personal best. When it is off, the job skips.`}
      />
      {BANDS.map((band) => (
        <section key={band.key} style={{ marginBottom: "1.4rem" }}>
          <h2>{band.label}</h2>
          <p className="muted">{band.hint}</p>
          <ReadingTable rows={rows.filter((row) => row.band === band.key)} basePath="/readings" showPerson={user.role !== "USER"} />
        </section>
      ))}
    </>
  );
}
