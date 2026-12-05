import { PageIntro } from "@/components/bits";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Terms"
        title="A log, with a hard limit"
        lede="Using Peak Slip means you accept that the page is a record of numbers you typed."
      />
      <p>
        You are responsible for the personal best you set and for the meter number you enter. Peak Slip rounds the
        percent and labels it steady, slip, or care. A care label says seek care. It is not a diagnosis of asthma and
        it is not an inhaler dose.
      </p>
      <p>
        The software is provided as a desk for this install. It is not an emergency service. If a number worries you,
        contact a clinician or urgent service you already use. The office may suspend an account that is misused.
      </p>
      <p>
        Questions about these terms: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>.
      </p>
    </div>
  );
}
