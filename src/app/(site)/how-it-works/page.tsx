import { PageIntro } from "@/components/bits";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="How it works"
        title="Best, blow, percent"
        lede="Three steps. The third one is arithmetic."
      />
      <ol>
        <li>Set a personal best on your profile. That number is yours.</li>
        <li>Log the peak-flow number the meter showed, with a session and a time.</li>
        <li>Peak Slip stores the rounded percent of the best and a band.</li>
      </ol>
      <p>
        Steady is 80 percent or more. Slip is 50 through 79. Care is under 50. Today&apos;s page looks at the latest
        number whose clock time falls on the local day. If that percent is under 50, the page says seek care.
      </p>
      <p>
        Changing the personal best queues a PEAK_BAND job for the whole slip. Saving a number queues one for that row.
        The office can run due jobs. When bandEnabled is off, those jobs do not rewrite bands.
      </p>
    </div>
  );
}
