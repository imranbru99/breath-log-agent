import Link from "next/link";
import { notFound } from "next/navigation";
import { BandPill, CareCall, Flash, PageIntro, PercentMeter } from "@/components/bits";
import { canEditReading, canViewReading } from "@/lib/access";
import { seekCare } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { effortLabel } from "@/lib/efforts";
import { formatWhen } from "@/lib/format";
import { deleteReading } from "@/server/reading-actions";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const reading = await prisma.reading.findUnique({ where: { id } });
  return { title: reading ? `${reading.value}` : "Number" };
}

export default async function ReadingPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const reading = await prisma.reading.findUnique({
    where: { id },
    include: { user: { include: { profile: true } } },
  });
  if (!reading || !canViewReading(user, reading.userId)) notFound();
  const editable = canEditReading(user, reading.userId);

  return (
    <>
      <PageIntro
        kicker={effortLabel(reading.effort)}
        title={`${reading.value}`}
        lede={`${reading.percent}% of personal best ${reading.user.profile?.personalBest ?? "—"} · ${formatWhen(reading.recordedAt)}`}
      />
      <Flash saved={query.saved} error={query.error} />
      <p>
        <BandPill band={reading.band} /> {reading.user.name}
      </p>
      <PercentMeter percent={reading.percent} />
      <CareCall show={seekCare(reading.percent)} />
      {reading.percent > 100 ? (
        <p className="muted">This blow is above the personal best on file. Peak Slip will not raise the best for you.</p>
      ) : null}
      {reading.note ? <p>{reading.note}</p> : <p className="muted">No note on this number.</p>}
      {editable ? (
        <p>
          <Link className="btn" href={`/readings/${reading.id}/edit`}>
            Edit
          </Link>
        </p>
      ) : null}
      {editable ? (
        <form action={deleteReading}>
          <input type="hidden" name="id" value={reading.id} />
          <input type="hidden" name="returnTo" value="/readings" />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Confirm removal of this number</span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Remove number
          </button>
        </form>
      ) : null}
    </>
  );
}
