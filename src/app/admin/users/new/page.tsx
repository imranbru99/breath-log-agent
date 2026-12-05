import { PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <PageIntro kicker="People" title="Create an account" lede="A profile is created with the personal best you type, or zero if you leave it blank." />
      <UserForm roles={roles} actorRole={actor.role} />
    </>
  );
}
