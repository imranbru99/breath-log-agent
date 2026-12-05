import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { saveRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export const metadata = { title: "Role" };

export default async function RoleDetailPage({ params, searchParams }: Props) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const [role, permissions] = await Promise.all([
    prisma.role.findUnique({ where: { id }, include: { permissions: true } }),
    prisma.permission.findMany({ orderBy: { key: "asc" } }),
  ]);
  if (!role) notFound();
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const editable = can(actor, "roles.write");
  return (
    <>
      <PageIntro kicker="Role" title={role.name} lede={editable ? role.description : "Staff cannot edit roles."} />
      <Flash saved={query.saved} error={query.error} />
      {editable ? (
        <form className="fields" action={saveRole}>
          <input type="hidden" name="id" value={role.id} />
          <label>
            Description
            <textarea name="description" defaultValue={role.description} required minLength={8} />
          </label>
          <fieldset>
            <legend>Permissions</legend>
            {permissions.map((permission) => (
              <label className="check" key={permission.id}>
                <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={held.has(permission.id)} />
                <span>
                  {permission.name} <span className="muted">({permission.key})</span>
                </span>
              </label>
            ))}
          </fieldset>
          <button className="btn" type="submit">
            Save role
          </button>
        </form>
      ) : (
        <ul>
          {permissions
            .filter((permission) => held.has(permission.id))
            .map((permission) => (
              <li key={permission.id}>
                {permission.name} <span className="muted">({permission.key})</span>
              </li>
            ))}
        </ul>
      )}
    </>
  );
}
