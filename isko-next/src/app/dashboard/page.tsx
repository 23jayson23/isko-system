import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { uploadRequirements } from "@/actions/application";
import { ActionForm } from "@/components/action-form";
import { Calendar } from "@/components/calendar";
import { UploadField } from "@/components/upload-field";
import { AnnouncementItem, Empty, PageTitle, ProgressTracker, StatusBadge } from "@/components/ui";
import { requireStudent } from "@/lib/auth";
import { DOCUMENTS, MAX_FILE_BYTES, MAX_FILE_LABEL, programName, type DocumentKind } from "@/lib/constants";
import { announcements, applicationFor, documentsFor } from "@/lib/queries";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ submitted?: string }> }) {
  const user = await requireStudent("/dashboard");
  const app = await applicationFor(user.id);
  const docs = app ? await documentsFor(app.id) : [];
  const news = await announcements(20);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
  const kinds = Object.entries(DOCUMENTS) as [DocumentKind, (typeof DOCUMENTS)[DocumentKind]][];
  const missing = kinds.filter(([kind, d]) => d.required && !docs.some((doc) => doc.kind === kind)).length;

  const required = kinds.filter(([, d]) => d.required).length;

  // One clear instruction, chosen from where the application stands.
  const step: { title: string; body: string; href?: string; action?: string } = !app
    ? { title: "Start your application", body: "Fill in the four-step form. It only takes a few minutes.", href: "/apply", action: "Start application" }
    : app.status === "rejected"
      ? { title: "Revise your application", body: "Read the note below, fix your details and send the form again.", href: "/apply", action: "Revise now" }
      : missing && app.status !== "paid"
        ? { title: "Upload your requirements", body: `${missing} required file(s) left to upload.`, href: "#requirements", action: "Upload files" }
        : app.status === "paid"
          ? { title: "Your payout is complete", body: "Nothing else is needed from you. Watch announcements for updates." }
          : { title: "You are all set", body: "The office is working on your application. Check back here for updates." };

  return (
    <>
      <PageTitle title={`Welcome back, ${app?.first_name ?? user.username}`} intro="Follow your application and complete your requirements here." />
      {(await searchParams).submitted && app && (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">Application sent. Next, upload your requirements below.</p>
      )}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-linear-to-br from-navy-700 to-navy-900 p-6 text-white shadow-lift sm:p-7" aria-label="Next step">
        <div>
          <p className="eyebrow text-gold-300">Next step</p>
          <p className="mt-1 text-xl font-bold">{step.title}</p>
          <p className="mt-1 text-sm text-navy-200">{step.body}</p>
        </div>
        {step.href && <a href={step.href} className="btn-gold">{step.action}<ArrowRight className="size-4" aria-hidden /></a>}
      </section>

      <section className="card space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-base font-bold">Application progress</h2>
            {app && <p className="text-sm text-slate-600">{programName(app.program)}</p>}
          </div>
          {app && <StatusBadge status={app.status} />}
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
        <section id="requirements" className="card scroll-mt-20">
          <h2 className="font-sans text-base font-bold">Requirements</h2>
          {!app ? (
            <p className="mt-2 text-sm text-slate-600">Submit your application form first, then upload your documents here.</p>
          ) : (
            <ActionForm action={uploadRequirements} maxUploadBytes={MAX_FILE_BYTES} className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="col-span-full">
                <div className="flex justify-between text-sm font-semibold">
                  <span>{missing ? `${missing} required file(s) still missing` : "All required files are in"}</span>
                  <span className="text-navy-700">{required - missing}/{required}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${((required - missing) / required) * 100}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-500">PNG, JPG or PDF, up to {MAX_FILE_LABEL} each, and {MAX_FILE_LABEL} in total per save.</p>
              </div>
              <label className="field">General weighted average (GWA)<input className="input" name="gwa" inputMode="decimal" defaultValue={app.gwa} placeholder="1.75" /></label>
              {kinds.map(([kind, info]) => {
                const doc = docs.find((d) => d.kind === kind);
                return (
                  <UploadField key={`${kind}-${doc?.stored_name}`} name={kind} label={info.label} required={info.required}
                    locked={app.status === "paid"} saved={doc && { id: doc.id, original_name: doc.original_name }} />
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
