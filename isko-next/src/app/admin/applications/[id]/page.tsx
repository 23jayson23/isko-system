import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteApplication, updateApplication } from "@/actions/admin";
import { ActionForm } from "@/components/action-form";
import { PageTitle, StatusBadge } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { DOCUMENTS, formatDate, PROGRAMS, SEMESTERS, STATUSES, type Application, type DocumentKind } from "@/lib/constants";
import { get } from "@/lib/db";
import { documentsFor } from "@/lib/queries";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const app = await get<Application>("SELECT * FROM applications WHERE id = ?", Number((await params).id));
  if (!app) notFound();
  const docs = await documentsFor(app.id);

  const details = [
    ["LRN / ID", app.lrn],
    ["Address", [app.barangay, app.municipality, app.province].filter(Boolean).join(", ")],
    ["Email", app.email], ["Mobile", app.phone], ["Gender", app.gender], ["Civil status", app.civil_status],
    ["GWA", app.gwa], ["Submitted", formatDate(app.created_at)], ["Last updated", formatDate(app.updated_at)],
  ];

  return (
    <>
      <Link href="/admin/applications" className="text-sm font-semibold text-navy-700 hover:underline">← All applications</Link>
      <PageTitle title={`${app.first_name} ${app.middle_name} ${app.last_name}`}><StatusBadge status={app.status} /></PageTitle>
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <section className="card">
            <h2 className="font-sans text-base font-bold">Personal information</h2>
            <dl className="mt-3 divide-y divide-slate-100 text-sm">
              {details.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8rem_1fr] gap-3 py-2">
                  <dt className="text-slate-500">{k}</dt><dd className="break-words font-semibold">{v || "Not given"}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="card">
            <h2 className="font-sans text-base font-bold">Documents</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {(Object.keys(DOCUMENTS) as DocumentKind[]).map((kind) => {
                const doc = docs.find((d) => d.kind === kind);
                return (
                  <li key={kind} className="rounded-xl border border-slate-200 p-3 text-sm">
                    <p className="font-semibold">{DOCUMENTS[kind].label}</p>
                    {doc ? (
                      <a href={`/api/files/${doc.id}`} target="_blank" className="mt-2 block">
                        {doc.mime.startsWith("image/") ? (
                          // eslint-disable-next-line @next/next/no-img-element -- private file behind a session cookie
                          <img src={`/api/files/${doc.id}`} alt={DOCUMENTS[kind].label} className="h-32 w-full rounded-lg object-cover" />
                        ) : <span className="underline">Open PDF</span>}
                      </a>
                    ) : <p className="mt-2 text-slate-500">{DOCUMENTS[kind].required ? "Missing" : "Not provided"}</p>}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
        <div className="space-y-4">
          <ActionForm action={updateApplication} className="card flex flex-col gap-4">
            <input type="hidden" name="id" value={app.id} />
            <label className="field">Status<select className="input" name="status" defaultValue={app.status}>{Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="field">Semester<select className="input" name="semester" defaultValue={app.semester}>{Object.entries(SEMESTERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="field">Program<select className="input" name="program" defaultValue={app.program}>{PROGRAMS.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</select></label>
            <label className="field">Scholar standing<select className="input" name="active" defaultValue={app.active}><option value="1">Active</option><option value="0">Inactive</option></select></label>
            <label className="field">Remarks to the student<textarea className="input min-h-24" name="remarks" maxLength={500} defaultValue={app.remarks} /></label>
            <button className="btn-primary">Save changes</button>
          </ActionForm>
          <ActionForm action={deleteApplication} confirm="Delete this application and its documents? This cannot be undone.">
            <input type="hidden" name="id" value={app.id} /><button className="btn-danger w-full">Delete application</button>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
