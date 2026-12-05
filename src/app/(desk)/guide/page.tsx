import { PageIntro } from "@/components/bits";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <div className="prose">
      <PageIntro
        kicker="Guide"
        title="How to keep the slip honest"
        lede="Four habits. None of them is a treatment."
      />
      <ol>
        <li>Set the personal best yourself. Leave it until you decide it should change.</li>
        <li>Type the number the meter showed. Do not average blows in your head unless that is the number you mean to store.</li>
        <li>Pick dawn, day, dusk, or extra so a later CSV still makes sense.</li>
        <li>If today&apos;s percent is under 50, the today page says seek care. Use a clinician or urgent service you already have.</li>
      </ol>
      <p>
        Peak Slip will not recommend an inhaler dose and will not diagnose asthma. The office flag bandEnabled controls
        whether PEAK_BAND rewrites old rows. A fresh save still scores immediately.
      </p>
    </div>
  );
}
