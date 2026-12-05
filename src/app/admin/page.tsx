import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { bandEnabled, publicBrand } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Office" };

export default async function AdminHome() {
  const user = await requireDesk();
  const [people, readings, jobs, messages, enabled, brand] = await Promise.all([
    prisma.user.count(),
    prisma.reading.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    bandEnabled(),
    publicBrand(),
  ]);
  return (
    <>
      <PageIntro
        kicker={brand.slipName}
        title={`Office · ${user.name}`}
        lede="Staff can run numbers, jobs, and the journal. Staff cannot edit roles and cannot delete accounts."
      />
      <div className="stats">
        <div className="stat">
          <span className="muted">People</span>
          <b>{people}</b>
        </div>
        <div className="stat">
          <span className="muted">Numbers</span>
          <b>{readings}</b>
        </div>
        <div className="stat">
          <span className="muted">Pending jobs</span>
          <b>{jobs}</b>
        </div>
        <div className="stat">
          <span className="muted">Messages</span>
          <b>{messages}</b>
        </div>
      </div>
      <p>bandEnabled is {enabled ? "on" : "off"}. The only job type is PEAK_BAND.</p>
      <p>
        <Link className="btn" href="/admin/jobs">
          Open jobs
        </Link>{" "}
        <Link className="btn btn-ghost" href="/admin/readings">
          All numbers
        </Link>
      </p>
    </>
  );
}
