import { PageIntro } from "@/components/bits";
import { ReadingForm } from "@/components/forms";
import { activePeople, canWriteAll, ownerBest } from "@/lib/access";
import { requireUser } from "@/server/session";
import Link from "next/link";

export const metadata = { title: "Log a number" };

export default async function NewReadingPage() {
  const user = await requireUser();
  const assign = canWriteAll(user);
  const [people, best] = await Promise.all([assign ? activePeople() : Promise.resolve([]), ownerBest(user.id)]);
  return (
    <>
      <PageIntro
        kicker="Log"
        title="Add a peak-flow number"
        lede="Type the number the meter showed. The percent uses the personal best on the account."
      />
      {!assign && best < 60 ? (
        <p>
          Set a personal best first. <Link href="/best">Open personal best</Link>
        </p>
      ) : (
        <ReadingForm people={people} canAssign={assign} personalBest={best} />
      )}
    </>
  );
}
