import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export const metadata = { title: "Job" };

export default async function JobDetailPage({ params, searchParams }: Props) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <>
      <PageIntro kicker={job.type} title={job.status} lede={`Queued ${formatWhen(job.createdAt)} by ${job.createdBy?.name || "the system"}.`} />
      <Flash saved={query.saved} />
      <dl className="card">
        <dt>Run at</dt>
        <dd>{formatWhen(job.runAt)}</dd>
        <dt>Attempts</dt>
        <dd>{job.attempts}</dd>
        <dt>Payload</dt>
        <dd>
          <code>{job.payload}</code>
        </dd>
        <dt>Result</dt>
        <dd>{job.result || "—"}</dd>
        <dt>Last error</dt>
        <dd>{job.lastError || "—"}</dd>
      </dl>
    </>
  );
}
