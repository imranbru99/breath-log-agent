import { Flash, PageIntro } from "@/components/bits";
import { BestForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Personal best" };

export default async function BestPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const profile = await prisma.profile.findUnique({ where: { userId: user.id } });
  return (
    <>
      <PageIntro
        kicker="Personal best"
        title="The number you set"
        lede="Every later percent is the peak-flow number divided by this best. Saving queues PEAK_BAND for your slip."
      />
      <Flash saved={query.saved} />
      <BestForm personalBest={profile?.personalBest || 0} meterLabel={profile?.meterLabel || ""} />
    </>
  );
}
