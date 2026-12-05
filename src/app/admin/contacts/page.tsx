import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Messages" title="Contact inbox" lede="Notes from the public form. They are not care requests the slip will answer." />
      <Flash saved={query.saved} />
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Link href={`/admin/contacts/${row.id}`}>{row.subject}</Link>
            <span className="muted">
              {" "}
              · {row.name} · {formatWhen(row.createdAt)}
            </span>
          </li>
        ))}
        {rows.length === 0 ? <li className="muted">Inbox is empty.</li> : null}
      </ul>
    </>
  );
}
