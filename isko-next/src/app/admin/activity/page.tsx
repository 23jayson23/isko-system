import { Empty, PageTitle } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { all } from "@/lib/db";

export default async function ActivityPage() {
  await requireAdmin();
  const rows = await all<{ id: number; actor: string; action: string; detail: string; created_at: string }>("SELECT * FROM activity ORDER BY id DESC LIMIT 200");
  return (
    <>
      <PageTitle title="Activity log" intro="The 200 most recent actions." />
      {rows.length ? (
        <div className="card overflow-x-auto p-2 sm:p-3">
          <table className="table">
            <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap">{new Date(`${r.created_at.replace(" ", "T")}Z`).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" })}</td>
                  <td className="font-semibold">{r.actor}</td><td>{r.action}</td><td>{r.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty>Nothing recorded yet.</Empty>}
    </>
  );
}
