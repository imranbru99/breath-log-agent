import { PageIntro } from "@/components/bits";

export const metadata = { title: "Accessibility" };

export default function AccessPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Access"
        title="Air blue on white, with a night paper"
        lede="The slip is meant to be read without a diagram."
      />
      <p>
        Text and background keep a clear contrast in the white theme and in the night theme. Focus rings use the deep
        air blue. The seek-care sentence is a heading, not color alone. Tables include column names. A skip link jumps
        to the main content.
      </p>
      <p>
        If a control is hard to use, write to <a href="mailto:me@imrandev.bd">me@imrandev.bd</a> and name the page.
      </p>
    </div>
  );
}
