import Link from "next/link";
import { importApplications } from "@/actions/admin";
import { ActionForm } from "@/components/action-form";
import { Empty, PageTitle, StatusBadge } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDate, PROGRAMS, STATUSES, type Application } from "@/lib/constants";
import { all, get } from "@/lib/db";
import { applicationWhere } from "@/lib/queries";

const PAGE_SIZE = 10;

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const query = await searchParams;
  const filter = { q: query.q ?? "", status: query.status ?? "", program: query.program ?? "" };
  const { where, params } = applicationWhere(filter);
  const total = (await get<{ n: number }>(`SELECT COUNT(*) AS n FROM applications ${where}`, ...params))!.n;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(query.page)) || 1));
  const rows = await all<Application>(`SELECT * FROM applications ${where} ORDER BY created_at DESC, id DESC LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`, ...params);
  const counts = new Map((await all<{ status: string; n: number }>("SELECT status, COUNT(*) AS n FROM applications GROUP BY status")).map((r) => [r.status, r.n]));
  const tabs = [["", "All", [...counts.values()].reduce((a, b) => a + b, 0)] as const, ...Object.entries(STATUSES).map(([k, v]) => [k, v, counts.get(k) ?? 0] as const)];
  const link = (n: number) => `?${new URLSearchParams({ ...filter, page: String(n) })}`;

  return (
    <>
      <PageTitle title="Applications" intro={`${total} matching`}>
        <a className="btn-outline" href={`/api/export?${new URLSearchParams(filter)}`}>Export CSV</a>
      </PageTitle>

      <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Filter by status">
        {tabs.map(([key, label, n]) => (
          <Link key={key} href={`?${new URLSearchParams({ q: filter.q, program: filter.program, status: key })}`} aria-current={filter.status === key ? "page" : undefined}
            className="btn-outline whitespace-nowrap px-4 aria-[current=page]:border-navy-700 aria-[current=page]:bg-navy-700 aria-[current=page]:text-white">
            {label}<span className="rounded-full bg-slate-500/15 px-2 text-xs">{n}</span>
          </Link>
        ))}
      </nav>

      <form className="grid gap-3 md:grid-cols-[1fr_1fr_auto]" role="search">
        <input type="hidden" name="status" value={filter.status} />
        <input className="input" type="search" name="q" defaultValue={filter.q} placeholder="Search name, LRN or email" aria-label="Search" />
        <select key={filter.program} className="input" name="program" defaultValue={filter.program} aria-label="Program">
          <option value="">All programs</option>
          {PROGRAMS.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
        </select>
        <button className="btn-primary">Search</button>
      </form>

      {rows.length ? (
        <div className="card overflow-x-auto p-2 sm:p-3">
          <table className="table">
            <thead><tr><th>LRN</th><th>Name</th><th>Program</th><th>Date</th><th>Status</th><th><span className="sr-only">Action</span></th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className="tabular-nums">{a.lrn}</td>
                  <td>
                    <span className="flex items-center gap-3 font-semibold text-navy-900">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy-50 text-xs text-navy-700" aria-hidden>{a.first_name[0]}{a.last_name[0]}</span>
                      {a.last_name}, {a.first_name}
                    </span>
                  </td>
                  <td>{a.program}</td>
                  <td className="whitespace-nowrap">{formatDate(a.created_at)}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td><Link className="btn-outline px-4 py-1.5" href={`/admin/applications/${a.id}`}>Review</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty>No applications match.<Link className="btn-outline" href="/admin/applications">Clear filters</Link></Empty>}

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-3 text-sm font-semibold" aria-label="Pagination">
          {page > 1 && <Link className="btn-outline" href={link(page - 1)}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link className="btn-outline" href={link(page + 1)}>Next</Link>}
        </nav>
      )}

      <details className="card">
        <summary className="cursor-pointer font-bold text-navy-700">Import from CSV</summary>
        <p className="mt-2 text-sm text-slate-600">The first row needs <code>lrn, first_name, last_name, program</code>. Program uses the short code, such as TWSP. Exported files can be imported again.</p>
        <ActionForm action={importApplications} resetOnSuccess className="mt-3 flex flex-wrap items-center gap-3">
          <input type="file" name="file" accept=".csv,text/csv" required aria-label="CSV file" className="text-sm" />
          <button className="btn-primary">Import</button>
        </ActionForm>
      </details>
    </>
  );
}
