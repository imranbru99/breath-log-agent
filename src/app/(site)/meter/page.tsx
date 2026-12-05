import { PageIntro } from "@/components/bits";
import { VALUE_MAX, VALUE_MIN } from "@/lib/bands";

export const metadata = { title: "Meter" };

export default function MeterPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Meter"
        title="Type the number the meter already showed"
        lede="Peak Slip does not coach a technique and does not read a device."
      />
      <p>
        A peak-flow meter you already own shows a number. You type that number. Peak Slip accepts whole numbers from{" "}
        {VALUE_MIN} to {VALUE_MAX}. The optional meter label on the profile is a name for your notes, such as the
        pocket meter by the north window.
      </p>
      <p>
        If the blow is higher than the personal best, the percent can sit above 100 and the band stays steady. Peak
        Slip will not replace the best. You can raise it yourself on the personal best page, and a PEAK_BAND job will
        rescore older rows when bandEnabled is on.
      </p>
    </div>
  );
}
