import { PageIntro } from "@/components/bits";
import { ReadingForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Log for someone" };

export default async function AdminNewReading() {
  const actor = await requirePermission("readings.write.all");
  const people = await activePeople();
  return (
    <>
      <PageIntro kicker="Office" title="Log a number for an account" lede="The percent uses that account's personal best. If the best is empty, set it on the person page first." />
      <ReadingForm people={people} canAssign personalBest={0} />
      <p className="muted">Signed in as {actor.name}.</p>
    </>
  );
}
