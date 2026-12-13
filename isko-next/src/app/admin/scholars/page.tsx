import Link from "next/link";
import { Empty, PageTitle, StatusBadge } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { SEMESTERS, type Application } from "@/lib/constants";
import { all } from "@/lib/db";

export default async function ScholarsPage() {
  await requireAdmin();
  const rows = await all<Application>("SELECT * FROM applications WHERE status IN ('approved','accounting','paid') ORDER BY last_name, first_name");
  return (
    <>
      <PageTitle title="Scholars" intro="Approved applicants and where they are in their studies." />
      {rows.length ? (
        <div className="card overflow-x-auto p-2 sm:p-3">
          <table className="table">
            <thead><tr><th>Name</th><th>Contact</th><th>Program</th><th>Semester</th><th>Standing</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td><Link className="font-semibold text-navy-700 underline" href={`/admin/applications/${a.id}`}>{a.last_name}, {a.first_name}</Link></td>
                  <td>{a.email}<br /><span className="text-slate-500">{a.phone}</span></td>
                  <td>{a.program}</td>
                  <td>{SEMESTERS[a.semester]}</td>
                  <td>{a.active ? "Active" : "Inactive"}</td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty>No approved scholars yet.</Empty>}
    </>
  );
}
