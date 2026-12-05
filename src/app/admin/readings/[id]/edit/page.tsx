import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { ReadingForm } from "@/components/forms";
import { activePeople, canEditReading } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit number" };

export default async function AdminEditReading({ params }: Props) {
  const actor = await requirePermission("readings.write.all");
  const { id } = await params;
  const reading = await prisma.reading.findUnique({ where: { id } });
  if (!reading || !canEditReading(actor, reading.userId)) notFound();
  const people = await activePeople();
  return (
    <>
      <PageIntro kicker="Office" title="Edit a number" lede="The save queues PEAK_BAND for this row." />
      <ReadingForm reading={reading} people={people} canAssign personalBest={0} />
    </>
  );
}
