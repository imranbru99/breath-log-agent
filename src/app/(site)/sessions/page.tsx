import { EFFORTS } from "@/lib/efforts";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "Sessions" };

export default function SessionsPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Sessions"
        title="Dawn, day, dusk, extra"
        lede="A session is a clock label so two numbers on the same day can be told apart. It is not a schedule."
      />
      <div className="grid-2">
        {EFFORTS.map((effort) => (
          <article className="card" key={effort.key}>
            <h2>{effort.label}</h2>
            <p>{effort.hint}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
