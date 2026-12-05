import { PageIntro } from "@/components/bits";

export const metadata = { title: "FAQ" };

const FAQ = [
  ["What is a personal best here?", "A whole number you type, from 60 to 900. It is the reference for every later percent. Peak Slip does not look up a predicted value."],
  ["When does the page say seek care?", "When the stored percent of today's latest number is under 50. Fifty percent is slip, not care."],
  ["Does a care label mean asthma?", "No. Peak Slip does not diagnose asthma. The sentence is seek care, so you can use a clinician or urgent service you already have."],
  ["Will it tell me an inhaler dose?", "No. Doses are never written on a page, in a notice, or in a job result."],
  ["What does PEAK_BAND do?", "It recomputes percent and band from the current personal best. If bandEnabled is off, it skips and leaves the stored row alone."],
  ["Can staff delete my account?", "No. Deleting accounts and editing role permissions are admin-only."],
  ["Can I export the slip?", "Yes. The CSV page downloads value, personal best, percent, session, band, note, and time."],
];

export default function FaqPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro kicker="FAQ" title="Short answers" lede="If the question is about your own breathing, this page is the wrong place." />
      <div className="stack">
        {FAQ.map(([q, a]) => (
          <article className="card" key={q}>
            <h2>{q}</h2>
            <p>{a}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
