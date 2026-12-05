import { PageIntro } from "@/components/bits";
import { BANDS } from "@/lib/bands";
import { EFFORTS } from "@/lib/efforts";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.readings") || can(user, "readings.read.all");
  return (
    <>
      <PageIntro
        kicker="CSV"
        title="Download the slip"
        lede="The file includes time, value, personal best, percent, session, band, note, and the person."
      />
      <form className="filters" action="/api/readings/export" method="get">
        {all ? (
          <label>
            Scope
            <select name="scope" defaultValue="own">
              <option value="own">My numbers</option>
              <option value="all">Every slip</option>
            </select>
          </label>
        ) : (
          <input type="hidden" name="scope" value="own" />
        )}
        <label>
          Band
          <select name="band" defaultValue="">
            <option value="">Any</option>
            {BANDS.map((band) => (
              <option key={band.key} value={band.key}>
                {band.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Session
          <select name="effort" defaultValue="">
            <option value="">Any</option>
            {EFFORTS.map((effort) => (
              <option key={effort.key} value={effort.key}>
                {effort.label}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Download CSV
        </button>
      </form>
    </>
  );
}
