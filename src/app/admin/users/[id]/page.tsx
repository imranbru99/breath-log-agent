import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export const metadata = { title: "Account" };

export default async function UserDetailPage({ params, searchParams }: Props) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const [person, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true, profile: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!person) notFound();
  const writable = can(actor, "users.write") && (actor.role === "ADMIN" || person.role.name !== "ADMIN");
  return (
    <>
      <PageIntro kicker={person.role.name} title={person.name} lede={person.email} />
      <Flash saved={query.saved} error={query.error} />
      {writable ? (
        <UserForm
          actorRole={actor.role}
          roles={roles}
          user={{
            id: person.id,
            name: person.name,
            email: person.email,
            phone: person.phone,
            address: person.address,
            roleId: person.roleId,
            active: person.active,
            notifyOnCare: person.notifyOnCare,
            personalBest: person.profile?.personalBest || 0,
            meterLabel: person.profile?.meterLabel || "",
          }}
        />
      ) : (
        <p>Personal best {person.profile?.personalBest || "not set"}. This account is view only for your role.</p>
      )}
      {can(actor, "users.delete") ? (
        <form action={deleteUser}>
          <input type="hidden" name="id" value={person.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Confirm deletion of this account and its numbers</span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Staff cannot delete accounts.</p>
      )}
    </>
  );
}
