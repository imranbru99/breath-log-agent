import { Disclaimer } from "@/components/disclaimer";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Disclaimer"
        title="Seek care is a sentence, not a plan"
        lede="Read this before you treat a band as anything more than a label on a number you typed."
      />
      <Disclaimer />
      <p>
        Peak Slip is not a medical device. It does not measure airflow. It does not connect to a meter. It does not
        diagnose asthma, and it does not recommend an inhaler dose, a medicine, or a schedule.
      </p>
      <p>
        A number under 50 percent of the personal best you set is marked care so the today page and the number page
        can say seek care. Use the care relationship or urgent service you already have. Peak Slip does not call them.
      </p>
      <p>
        If the flag bandEnabled is off, older bands may sit unchanged until an admin turns the flag on and runs
        PEAK_BAND. The percent shown after a fresh save still uses the rule above.
      </p>
    </div>
  );
}
