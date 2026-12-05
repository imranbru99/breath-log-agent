import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { formatWhen } from "@/lib/format";
import { enqueueBand, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; failed?: string }>;
}) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, people] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: { select: { name: true } } } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);
  return (
    <>
      <PageIntro
        kicker="PEAK_BAND"
        title="Score jobs"
        lede="A job rescores one number or one person's slip against the current personal best. If bandEnabled is off, the job completes as a skip."
      />
      <Flash saved={query.saved} error={query.error} processed={query.processed} completed={query.completed} failed={query.failed} />
      {can(actor, "jobs.process") ? (
        <>
          <form action={processJobs}>
            <button className="btn" type="submit">
              Run due jobs
            </button>
          </form>
          <form className="filters" action={enqueueBand} style={{ marginTop: "1rem" }}>
            <label>
              Person
              <select name="userId" defaultValue={people[0]?.id}>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Or a reading id
              <input name="readingId" placeholder="Optional" />
            </label>
            <button className="btn" type="submit">
              Queue PEAK_BAND
            </button>
          </form>
        </>
      ) : null}
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{formatWhen(job.createdAt)}</Link>
                </td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.createdBy?.name || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
