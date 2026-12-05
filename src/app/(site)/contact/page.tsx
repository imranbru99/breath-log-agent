import { Flash, PageIntro } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  const user = await getSessionUser();
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Contact"
        title="Write to the slip"
        lede="Questions about the software go to the office inbox. For a number under 50 percent, use a clinician or urgent service you already have. This form does not call anyone."
      />
      <Flash saved={query.saved} />
      <ContactForm name={user?.name || ""} email={user?.email || ""} />
      <p className="muted">
        Software: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>.
      </p>
    </div>
  );
}
