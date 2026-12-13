import { ArrowRight, GraduationCap, UserCheck, Users, UserX } from "lucide-react";
import Link from "next/link";
import { BarList, Columns } from "@/components/charts";
import { PageTitle } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { PROGRAMS, STATUSES } from "@/lib/constants";
import { all, get } from "@/lib/db";

export default async function AdminHome() {
  await requireAdmin();
  const totals = (await get<Record<"applicants" | "scholars" | "active" | "inactive", number>>(
    `SELECT COUNT(*) AS applicants,
       COALESCE(SUM(status IN ('approved','accounting','paid')), 0) AS scholars,
       COALESCE(SUM(status IN ('approved','accounting','paid') AND active = 1), 0) AS active,
       COALESCE(SUM(status IN ('approved','accounting','paid') AND active = 0), 0) AS inactive
     FROM applications`,
  ))!;
  const group = async (column: "program" | "status") =>
    new Map((await all<{ k: string; n: number }>(`SELECT ${column} AS k, COUNT(*) AS n FROM applications GROUP BY ${column}`)).map((r) => [r.k, r.n]));
  const byProgram = await group("program");
  const byStatus = await group("status");

  // Last 12 months, including months with no applications.
  const byMonth = new Map((await all<{ k: string; n: number }>("SELECT strftime('%Y-%m', created_at, '+8 hours') AS k, COUNT(*) AS n FROM applications GROUP BY k")).map((r) => [r.k, r.n]));
  const [year, month] = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }).split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(Date.UTC(year, month - 12 + i, 1));
    return {
      label: date.toLocaleDateString("en-PH", { month: "short", year: "numeric", timeZone: "UTC" }),
      value: byMonth.get(date.toISOString().slice(0, 7)) ?? 0,
    };
  });

  const tiles = [
    { label: "Applicants", value: totals.applicants, icon: Users, href: "/admin/applications" },
    { label: "Scholars", value: totals.scholars, icon: GraduationCap, href: "/admin/scholars" },
    { label: "Active", value: totals.active, icon: UserCheck, href: "/admin/scholars" },
    { label: "Not active", value: totals.inactive, icon: UserX, href: "/admin/scholars" },
  ];
  const waiting = byStatus.get("submitted") ?? 0;

  return (
    <>
      <PageTitle title="Dashboard" intro={waiting ? `${waiting} application(s) waiting for review.` : "No applications are waiting for review."}>
        {waiting > 0 && <Link className="btn-primary" href="/admin/applications?status=submitted">Review now<ArrowRight className="size-4" aria-hidden /></Link>}
      </PageTitle>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href} className="card card-hover">
            <span className="icon-tile"><Icon className="size-5" aria-hidden /></span>
            <p className="mt-4 text-3xl font-extrabold text-navy-900">{value.toLocaleString("en-PH")}</p>
            <p className="text-sm font-semibold text-slate-500">{label}</p>
          </Link>
        ))}
      </div>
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
