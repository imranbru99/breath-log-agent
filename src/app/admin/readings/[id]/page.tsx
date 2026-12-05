import Link from "next/link";
import { notFound } from "next/navigation";
import { BandPill, CareCall, Flash, PageIntro } from "@/components/bits";
import { canEditReading } from "@/lib/access";
import { seekCare } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { effortLabel } from "@/lib/efforts";
import { formatWhen } from "@/lib/format";
import { deleteReading } from "@/server/reading-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const reading = await prisma.reading.findUnique({ where: { id } });
  return { title: reading ? `${reading.value}` : "Number" };
}

export default async function AdminReadingPage({ params, searchParams }: Props) {
  const actor = await requirePermission("readings.read.all");
  const { id } = await params;
  const query = await searchParams;
  const reading = await prisma.reading.findUnique({
    where: { id },
    include: { user: { include: { profile: true } } },
  });
  if (!reading) notFound();
  const editable = canEditReading(actor, reading.userId);
  return (
    <>
      <PageIntro
        kicker={effortLabel(reading.effort)}
        title={`${reading.value} · ${reading.user.name}`}
        lede={`${reading.percent}% of personal best ${reading.user.profile?.personalBest ?? "—"} · ${formatWhen(reading.recordedAt)}`}
      />
      <Flash saved={query.saved} error={query.error} />
      <p>
        <BandPill band={reading.band} />
      </p>
      <CareCall show={seekCare(reading.percent)} />
      {reading.note ? <p>{reading.note}</p> : <p className="muted">No note.</p>}
      {editable ? (
        <p>
          <Link className="btn" href={`/admin/readings/${reading.id}/edit`}>
            Edit
          </Link>
        </p>
      ) : null}
      {editable ? (
        <form action={deleteReading}>
          <input type="hidden" name="id" value={reading.id} />
          <input type="hidden" name="returnTo" value="/admin/readings" />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Confirm removal</span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Remove number
          </button>
        </form>
      ) : null}
    </>
  );
}
