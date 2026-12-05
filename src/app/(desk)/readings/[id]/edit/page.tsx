import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { ReadingForm } from "@/components/forms";
import { activePeople, canEditReading, canViewReading, canWriteAll, ownerBest } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit number" };

export default async function EditReadingPage({ params }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const reading = await prisma.reading.findUnique({ where: { id } });
  if (!reading || !canViewReading(user, reading.userId)) notFound();
  if (!canEditReading(user, reading.userId)) notFound();
  const assign = canWriteAll(user);
  const [people, best] = await Promise.all([
    assign ? activePeople() : Promise.resolve([]),
    ownerBest(reading.userId),
  ]);
  return (
    <>
      <PageIntro kicker="Edit" title="Update this number" lede="Saving rescores the percent against the personal best and queues PEAK_BAND." />
      <ReadingForm reading={reading} people={people} canAssign={assign} personalBest={best} />
    </>
  );
}
