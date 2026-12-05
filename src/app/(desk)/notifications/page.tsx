import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { dismissOwnNotice } from "@/server/admin-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage() {
  const user = await requireUser();
  const rows = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  const unread = rows.some((row) => !row.read);
  return (
    <>
      <PageIntro kicker="Notices" title="Care notes on your slip" lede="A care band can leave a notice. The notice repeats seek care. It does not add a dose." />
      {unread ? (
        <form action={markAllNotifications}>
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      <div className="stack">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <p className="kicker">{formatWhen(row.createdAt)}{row.read ? "" : " · unread"}</p>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
            <form action={row.read ? dismissOwnNotice : markNotification}>
              <input type="hidden" name="id" value={row.id} />
              <button className="btn btn-ghost" type="submit">
                {row.read ? "Dismiss" : "Mark read"}
              </button>
            </form>
          </article>
        ))}
        {rows.length === 0 ? <p className="muted">No notices.</p> : null}
      </div>
    </>
  );
}
