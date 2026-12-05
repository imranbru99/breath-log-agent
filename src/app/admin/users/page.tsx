import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "People" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const people = await prisma.user.findMany({
    include: { role: true, profile: true },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageIntro
        kicker="People"
        title="Accounts"
        lede={can(actor, "users.delete") ? "Admins can delete an account." : "Staff cannot delete accounts."}
      />
      <Flash saved={query.saved} />
      {can(actor, "users.write") ? (
        <p>
          <Link className="btn" href="/admin/users/new">
            New account
          </Link>
        </p>
      ) : null}
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Best</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id}>
                <td>
                  <Link href={`/admin/users/${person.id}`}>{person.name}</Link>
                </td>
                <td>{person.email}</td>
                <td>{person.role.name}</td>
                <td>{person.profile?.personalBest || "—"}</td>
                <td>{person.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
