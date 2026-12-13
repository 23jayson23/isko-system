import { BarList, Columns } from "@/components/charts";
import { PageTitle } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { PROGRAMS, STATUSES } from "@/lib/constants";
import { all, get } from "@/lib/db";

export default async function AdminHome() {
  await requireAdmin();
  const totals = get<Record<"applicants" | "scholars" | "active" | "inactive", number>>(
    `SELECT COUNT(*) AS applicants,
       COALESCE(SUM(status IN ('approved','accounting','paid')), 0) AS scholars,
       COALESCE(SUM(status IN ('approved','accounting','paid') AND active = 1), 0) AS active,
       COALESCE(SUM(status IN ('approved','accounting','paid') AND active = 0), 0) AS inactive
     FROM applications`,
  )!;
  const group = (column: "program" | "status") =>
    new Map(all<{ k: string; n: number }>(`SELECT ${column} AS k, COUNT(*) AS n FROM applications GROUP BY ${column}`).map((r) => [r.k, r.n]));
  const byProgram = group("program");
  const byStatus = group("status");

  // Last 12 months, including months with no applications.
  const byMonth = new Map(all<{ k: string; n: number }>("SELECT strftime('%Y-%m', created_at, '+8 hours') AS k, COUNT(*) AS n FROM applications GROUP BY k").map((r) => [r.k, r.n]));
  const [year, month] = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }).split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(Date.UTC(year, month - 12 + i, 1));
    return {
      label: date.toLocaleDateString("en-PH", { month: "short", year: "numeric", timeZone: "UTC" }),
      value: byMonth.get(date.toISOString().slice(0, 7)) ?? 0,
    };
  });

  const tiles = [["Applicants", totals.applicants], ["Scholars", totals.scholars], ["Active", totals.active], ["Not active", totals.inactive]] as const;

  return (
    <>
      <PageTitle title="Dashboard" />
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label} className="card">
            <dt className="text-sm font-semibold text-slate-500">{label}</dt>
            <dd className="mt-1 text-3xl font-extrabold text-navy-700">{value.toLocaleString("en-PH")}</dd>
          </div>
        ))}
      </dl>
      <section className="card">
        <h2 className="mb-4 font-sans text-base font-bold">Applications per month</h2>
        <Columns data={months} caption="Applications received in the last 12 months" />
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 font-sans text-base font-bold">By program</h2>
          <BarList data={PROGRAMS.map((p) => ({ label: p.name, value: byProgram.get(p.code) ?? 0 }))} />
        </section>
        <section className="card">
          <h2 className="mb-4 font-sans text-base font-bold">By status</h2>
          <BarList data={Object.entries(STATUSES).map(([key, label]) => ({ label, value: byStatus.get(key) ?? 0 }))} />
        </section>
      </div>
    </>
  );
}
