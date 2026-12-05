import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({
    include: { permissions: true, _count: { select: { users: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageIntro
        kicker="Roles"
        title="Admin, staff, member"
        lede={can(actor, "roles.write") ? "Admins can change the permission set." : "Staff cannot edit roles. This list is read only."}
      />
      <div className="stack">
        {roles.map((role) => (
          <article className="card" key={role.id}>
            <h2>
              <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
            </h2>
            <p>{role.description}</p>
            <p className="muted">
              {role._count.users} accounts · {role.permissions.length} permissions
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
