import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteNotification } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNoticesPage() {
  await requirePermission("notifications.read");
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true } } },
    take: 80,
  });
  return (
    <>
      <PageIntro kicker="Notices" title="Across accounts" lede="Care notices say seek care. They do not add an inhaler dose." />
      <div className="stack">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <p className="kicker">
              {row.user.name} · {formatWhen(row.createdAt)} · {row.read ? "read" : "unread"}
            </p>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
            <form action={deleteNotification}>
              <input type="hidden" name="id" value={row.id} />
              <button className="btn btn-ghost" type="submit">
                Remove
              </button>
            </form>
          </article>
        ))}
        {rows.length === 0 ? <p className="muted">No notices.</p> : null}
      </div>
    </>
  );
}
