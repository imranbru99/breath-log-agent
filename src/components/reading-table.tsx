import Link from "next/link";
import { BandPill, PercentMeter } from "@/components/bits";
import { effortLabel } from "@/lib/efforts";
import { formatWhen } from "@/lib/format";

export type ReadingRow = {
  id: string;
  value: number;
  percent: number;
  effort: string;
  recordedAt: Date;
  band: string;
  note: string;
  user?: { name: string; email: string };
};

export function ReadingTable({ rows, basePath, showPerson }: { rows: ReadingRow[]; basePath: string; showPerson?: boolean }) {
  if (!rows.length) return <p className="muted">No peak-flow numbers match this view.</p>;
  return (
    <div className="table-wrap">
      <table className="data">
        <thead>
          <tr>
            <th>When</th>
            <th>Number</th>
            <th>Percent of best</th>
            <th>Session</th>
            <th>Band</th>
            {showPerson ? <th>Person</th> : null}
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`${basePath}/${row.id}`}>{formatWhen(row.recordedAt)}</Link>
              </td>
              <td>{row.value}</td>
              <td>
                {row.percent}%
                <PercentMeter percent={row.percent} />
              </td>
              <td>{effortLabel(row.effort)}</td>
              <td>
                <BandPill band={row.band} />
              </td>
              {showPerson ? <td>{row.user?.name}</td> : null}
              <td>{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
