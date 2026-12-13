import Link from "next/link";
import { uploadRequirements } from "@/actions/application";
import { ActionForm } from "@/components/action-form";
import { Calendar } from "@/components/calendar";
import { AnnouncementItem, Empty, PageTitle, ProgressTracker, StatusBadge } from "@/components/ui";
import { requireStudent } from "@/lib/auth";
import { DOCUMENTS, programName, type DocumentKind } from "@/lib/constants";
import { announcements, applicationFor, documentsFor } from "@/lib/queries";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ submitted?: string }> }) {
  const user = await requireStudent("/dashboard");
  const app = applicationFor(user.id);
  const docs = app ? documentsFor(app.id) : [];
  const news = announcements(20);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
  const kinds = Object.entries(DOCUMENTS) as [DocumentKind, (typeof DOCUMENTS)[DocumentKind]][];
  const missing = kinds.filter(([kind, d]) => d.required && !docs.some((doc) => doc.kind === kind)).length;

  return (
    <>
      <PageTitle title={`Welcome back, ${app?.first_name ?? user.username}`} intro="Follow your application and complete your requirements here." />
      {(await searchParams).submitted && app && (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">Application sent. Next, upload your requirements below.</p>
      )}

      <section className="card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-base font-bold">Application progress</h2>
            {app && <p className="text-sm text-slate-600">{programName(app.program)}</p>}
          </div>
          {app ? <StatusBadge status={app.status} /> : <Link href="/apply" className="btn-gold">Start application</Link>}
        </div>
        <ProgressTracker status={app?.status} />
        {app?.remarks && (
          <p className={`rounded-xl p-4 text-sm ${app.status === "rejected" ? "bg-red-50 text-red-800" : "bg-navy-50"}`}>
            <b>Note from the office:</b> {app.remarks}{" "}
            {app.status === "rejected" && <Link href="/apply" className="font-bold underline">Revise your application</Link>}
          </p>
        )}
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="card">
          <h2 className="font-sans text-base font-bold">Requirements</h2>
          {!app ? (
            <p className="mt-2 text-sm text-slate-600">Submit your application form first, then upload your documents here.</p>
          ) : (
            <ActionForm action={uploadRequirements} className="mt-4 grid gap-4 sm:grid-cols-2">
              <p className="col-span-full text-sm text-slate-600">PNG, JPG or PDF, up to 5 MB each. {missing ? `${missing} required file(s) still missing.` : "All required files are in."}</p>
              <label className="field">General weighted average (GWA)<input className="input" name="gwa" inputMode="decimal" defaultValue={app.gwa} placeholder="1.75" /></label>
              {kinds.map(([kind, info]) => {
                const doc = docs.find((d) => d.kind === kind);
                return (
                  <div key={kind} className="rounded-xl border border-slate-200 p-3">
                    <label className="field">
                      <span>{info.label}{!info.required && <span className="font-normal text-slate-500"> (optional)</span>}</span>
                      <input type="file" name={kind} accept=".png,.jpg,.jpeg,.pdf" disabled={app.status === "paid"}
                        className="text-xs font-normal file:mr-3 file:rounded-full file:border-0 file:bg-navy-50 file:px-3 file:py-1.5 file:font-semibold file:text-navy-700" />
                    </label>
                    {doc && <p className="mt-2 text-xs text-emerald-800">✓ <a className="break-all underline" href={`/api/files/${doc.id}`} target="_blank">{doc.original_name}</a></p>}
                  </div>
                );
              })}
              {app.status !== "paid" && <button className="btn-primary col-span-full justify-self-start">Save requirements</button>}
            </ActionForm>
          )}
        </section>
        <Calendar today={today} events={news.filter((n) => n.event_date).map((n) => ({ date: n.event_date, title: n.title }))} />
      </div>

      <section className="space-y-3">
        <h2 className="text-xl">Announcements</h2>
        {news.length ? news.slice(0, 3).map((a) => <AnnouncementItem key={a.id} item={a} />) : <Empty>No announcements yet.</Empty>}
      </section>
    </>
  );
}
