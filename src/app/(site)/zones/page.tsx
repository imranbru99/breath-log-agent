import { BANDS, CARE_UNDER, SLIP_UNDER } from "@/lib/bands";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "Zones" };

export default function ZonesPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Zones"
        title="Three bands, one cut at 50"
        lede={`Care is under ${CARE_UNDER} percent. Slip runs from ${CARE_UNDER} through ${SLIP_UNDER - 1}. Steady starts at ${SLIP_UNDER}.`}
      />
      <div className="stack">
        {BANDS.map((band) => (
          <article className="card" key={band.key}>
            <h2>{band.label}</h2>
            <p>{band.hint}</p>
          </article>
        ))}
      </div>
      <p>
        The cuts do not move when an admin renames the install. Only the personal best changes the percent, because the
        percent is the number divided by that best.
      </p>
    </div>
  );
}
