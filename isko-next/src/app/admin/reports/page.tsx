import { PageTitle } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { PROGRAMS, STATUSES, type Status } from "@/lib/constants";
import { all } from "@/lib/db";
import { PrintButton } from "./print-button";

export default async function ReportsPage() {
  await requireAdmin();
  const counts = await all<{ program: string; status: Status; n: number }>("SELECT program, status, COUNT(*) AS n FROM applications GROUP BY program, status");
  const statuses = Object.keys(STATUSES) as Status[];
  const count = (program: string | null, status: Status | null) =>
    counts.filter((c) => (!program || c.program === program) && (!status || c.status === status)).reduce((sum, c) => sum + c.n, 0);

  return (
    <>
      <PageTitle title="Reports" intro="Applications per program and status."><PrintButton /></PageTitle>
      <div className="card overflow-x-auto p-2 sm:p-3">
        <table className="table">
          <thead>
            <tr><th>Program</th>{statuses.map((s) => <th key={s}>{STATUSES[s]}</th>)}<th>Total</th><th className="no-print">Download</th></tr>
          </thead>
          <tbody className="tabular-nums">
            {PROGRAMS.map((p) => (
              <tr key={p.code}>
                <td className="font-semibold">{p.name}</td>
                {statuses.map((s) => <td key={s}>{count(p.code, s)}</td>)}
                <td className="font-bold">{count(p.code, null)}</td>
                <td className="no-print"><a className="font-semibold text-navy-700 underline" href={`/api/export?program=${p.code}`}>CSV</a></td>
              </tr>
            ))}
            <tr className="bg-navy-50 font-bold">
              <td>All programs</td>
              {statuses.map((s) => <td key={s}>{count(null, s)}</td>)}
              <td>{count(null, null)}</td>
              <td className="no-print"><a className="text-navy-700 underline" href="/api/export">CSV</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
