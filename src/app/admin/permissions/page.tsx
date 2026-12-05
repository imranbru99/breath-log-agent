import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const rows = await prisma.permission.findMany({ orderBy: { key: "asc" }, include: { roles: { include: { role: true } } } });
  return (
    <>
      <PageIntro kicker="Permissions" title="What each key allows" lede="users.delete and roles.write stay off the staff role." />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Key</th>
              <th>Name</th>
              <th>Roles</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.key}</td>
                <td>
                  {row.name}
                  <div className="muted">{row.description}</div>
                </td>
                <td>{row.roles.map((link) => link.role.name).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
