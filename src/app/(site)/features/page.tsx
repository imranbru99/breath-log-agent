import { PageIntro } from "@/components/bits";

export const metadata = { title: "Features" };

const FEATURES = [
  ["Personal best", "You type the best. Peak Slip will not raise it when a later blow is higher."],
  ["Percent", "Each number is stored with the rounded percent of that best."],
  ["Today", "The latest number dated today is the one the today page judges. Under 50 percent, it says seek care."],
  ["Sessions", "Dawn, day, dusk, and extra are clock labels so a CSV stays readable."],
  ["CSV", "Export your own slip, or, with permission, every slip on the install."],
  ["PEAK_BAND", "A job rescores one number or a whole slip against the current personal best."],
  ["bandEnabled", "Turn the flag off and the job records a skip. Stored bands stay as they were."],
  ["Roles", "Admin, staff, and member. Delete-account and edit-role stay with admins."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Features"
        title="What the slip actually does"
        lede="Every feature is a record or a comparison. None of them is a treatment."
      />
      <div className="grid-2">
        {FEATURES.map(([title, body]) => (
          <article className="card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
