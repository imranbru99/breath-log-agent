import { PageIntro } from "@/components/bits";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="About"
        title="A white page for one number"
        lede="Peak Slip is a personal desk for peak-flow numbers. The palette is air blue and white because the work is a comparison, not a clinic."
      />
      <p>
        You set a personal best. You log the number a meter shows. Peak Slip stores the value, the percent of that best,
        and a band: steady, slip, or care. The care band is reserved for a number under 50 percent of the best you set.
      </p>
      <p>
        The office can run accounts, a journal, and a job named PEAK_BAND. That job rescores stored numbers when the
        personal best changes, and only while the bandEnabled flag is on. Staff can work the desk. Staff cannot edit
        roles and cannot delete accounts.
      </p>
      <p>
        Built for this install by Imran Ahmed. Write to <a href="mailto:me@imrandev.bd">me@imrandev.bd</a> or see{" "}
        <a href="https://github.com/imranbru99">github.com/imranbru99</a>.
      </p>
    </div>
  );
}
