import { ArrowRight, ArrowUpRight, CalendarDays, CircleCheck, FileCheck2, GraduationCap, Megaphone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { uploadRequirements } from "@/actions/application";
import { ActionForm } from "@/components/action-form";
import { Calendar } from "@/components/calendar";
import { UploadField } from "@/components/upload-field";
import { ProgressTracker, StatusBadge } from "@/components/ui";
import { requireStudent } from "@/lib/auth";
import { DOCUMENTS, MAX_FILE_BYTES, MAX_FILE_LABEL, formatDate, programName, type DocumentKind } from "@/lib/constants";
import { announcements, applicationFor, documentsFor } from "@/lib/queries";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ submitted?: string }> }) {
  const user = await requireStudent("/dashboard");
  const app = await applicationFor(user.id);
  const docs = app ? await documentsFor(app.id) : [];
  const news = await announcements(20);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
  const todayLabel = new Date().toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", timeZone: "Asia/Manila" });
  const kinds = Object.entries(DOCUMENTS) as [DocumentKind, (typeof DOCUMENTS)[DocumentKind]][];
  const missing = kinds.filter(([kind, d]) => d.required && !docs.some((doc) => doc.kind === kind)).length;
  const required = kinds.filter(([, d]) => d.required).length;
  const done = required - missing;
  const nextEvent = news.filter((n) => n.event_date && n.event_date >= today).sort((a, b) => a.event_date.localeCompare(b.event_date))[0];

  // One clear instruction, chosen from where the application stands.
  const step: { title: string; body: string; href?: string; action?: string } = !app
    ? { title: "Start your application", body: "Fill in the four-step form. It only takes a few minutes.", href: "/apply", action: "Start application" }
    : app.status === "rejected"
      ? { title: "Revise your application", body: "Read the note below, fix your details and send the form again.", href: "/apply", action: "Revise now" }
      : missing && app.status !== "paid"
        ? { title: "Upload your requirements", body: `${missing} required file${missing === 1 ? "" : "s"} left to upload before the office can review you.`, href: "#requirements", action: "Upload files" }
        : app.status === "paid"
          ? { title: "Your payout is complete", body: "Nothing else is needed from you. Watch announcements for updates." }
          : { title: "You are all set", body: "The office is working on your application. Check back here for updates." };

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{todayLabel}</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Welcome back, {app?.first_name ?? user.username}</h1>
        <p className="mt-2 text-sm text-slate-500 sm:text-base">Follow your application and complete your requirements here.</p>
      </header>

      {(await searchParams).submitted && app && (
        <p role="status" className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-linear-to-r from-emerald-50 to-white p-4 text-sm font-medium text-emerald-900 shadow-soft">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"><CircleCheck className="size-4" aria-hidden /></span>
          Application sent. Next, upload your requirements below.
        </p>
      )}

      {/* Hero: the one thing to do next, with requirement progress at a glance. */}
      <section aria-label="Next step" className="relative isolate overflow-hidden rounded-[28px] bg-linear-to-br from-navy-700 via-navy-800 to-navy-900 p-7 text-white shadow-lift sm:p-9">
        <div aria-hidden className="absolute -right-24 -top-32 -z-10 size-96 rounded-full bg-gold-400/25 blur-3xl" />
        <div aria-hidden className="absolute -bottom-40 left-1/3 -z-10 size-96 rounded-full bg-navy-600/50 blur-3xl" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_right,transparent,black_60%)]" />
        <div className="flex flex-wrap items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-300 ring-1 ring-white/15 backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-gold-300" aria-hidden />Next step
            </p>
            <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">{step.title}</h2>
            <p className="mt-2 text-sm leading-6 text-navy-100/80 sm:text-base">{step.body}</p>
            {step.href && (
              <a href={step.href} className="btn-gold mt-6 px-6 shadow-lg shadow-gold-500/30">{step.action}<ArrowRight className="size-4" aria-hidden /></a>
            )}
          </div>
          {app && <Ring done={done} total={required} />}
        </div>
      </section>

      {/* Key facts */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={<ShieldCheck className="size-5" aria-hidden />} label="Status">
          {app ? <StatusBadge status={app.status} /> : <span className="text-sm font-semibold text-slate-500">Not started</span>}
        </Stat>
        <Stat icon={<GraduationCap className="size-5" aria-hidden />} label="Program">
          <span className="line-clamp-1 text-sm font-bold text-navy-900" title={app ? programName(app.program) : undefined}>{app ? programName(app.program) : "None yet"}</span>
        </Stat>
        <Stat icon={<CalendarDays className="size-5" aria-hidden />} label="Next event">
          {nextEvent ? (
            <span className="line-clamp-1 text-sm font-bold text-navy-900" title={nextEvent.title}>
              <span className="text-amber-700">{formatDate(nextEvent.event_date)}</span> · {nextEvent.title}
            </span>
          ) : <span className="text-sm font-semibold text-slate-500">Nothing scheduled</span>}
        </Stat>
      </div>

      <section className="card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Your journey</p>
            <h2 className="mt-1 font-sans text-lg font-bold">Application progress</h2>
            {app && <p className="text-sm text-slate-500">{programName(app.program)}</p>}
          </div>
          {app && <StatusBadge status={app.status} />}
        </div>
        <div className="mt-8"><ProgressTracker status={app?.status} /></div>
        {app?.remarks && (
          <p className={`mt-6 rounded-2xl border p-4 text-sm leading-6 ${app.status === "rejected" ? "border-red-200 bg-red-50 text-red-800" : "border-navy-100 bg-navy-50 text-navy-900"}`}>
            <b>Note from the office:</b> {app.remarks}{" "}
            {app.status === "rejected" && <Link href="/apply" className="font-bold underline">Revise your application</Link>}
          </p>
        )}
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section id="requirements" className="card scroll-mt-20">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Documents</p>
              <h2 className="mt-1 font-sans text-lg font-bold">Requirements</h2>
            </div>
            {app && (
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${missing ? "bg-amber-50 text-amber-900 ring-amber-200" : "bg-emerald-50 text-emerald-800 ring-emerald-200"}`}>
                <FileCheck2 className="size-3.5" aria-hidden />{done} of {required} uploaded
              </span>
            )}
          </div>
          {!app ? (
            <p className="mt-4 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">Submit your application form first, then upload your documents here.</p>
          ) : (
            <ActionForm action={uploadRequirements} maxUploadBytes={MAX_FILE_BYTES} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="col-span-full">
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-linear-to-r from-emerald-400 to-emerald-600 transition-all duration-700" style={{ width: `${(done / required) * 100}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {missing ? `${missing} required file${missing === 1 ? "" : "s"} still missing.` : "All required files are in."} PNG, JPG or PDF, up to {MAX_FILE_LABEL} each and {MAX_FILE_LABEL} in total per save.
                </p>
              </div>
              <label className="field col-span-full rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  General weighted average (GWA)
                  <span className="block text-xs font-normal text-slate-500">From your latest grades, for example 1.75.</span>
                </span>
                <input className="input sm:max-w-40" name="gwa" inputMode="decimal" defaultValue={app.gwa} placeholder="1.75" />
              </label>
              {kinds.map(([kind, info]) => {
                const doc = docs.find((d) => d.kind === kind);
                return (
                  <UploadField key={`${kind}-${doc?.stored_name}`} name={kind} label={info.label} required={info.required}
                    locked={app.status === "paid"} saved={doc && { id: doc.id, original_name: doc.original_name }} />
                );
              })}
              {app.status !== "paid" && (
                <div className="col-span-full flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <p className="text-xs text-slate-500">Files you pick are only sent when you save.</p>
                  <button className="btn-primary px-6">Save requirements</button>
                </div>
              )}
            </ActionForm>
          )}
        </section>
        <Calendar today={today} events={news.filter((n) => n.event_date).map((n) => ({ date: n.event_date, title: n.title }))} />
      </div>

      <section className="card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Latest</p>
            <h2 className="mt-1 font-sans text-lg font-bold">Announcements</h2>
          </div>
          <Link href="/announcements" className="inline-flex items-center gap-1 text-sm font-bold text-navy-700 hover:underline">View all<ArrowUpRight className="size-4" aria-hidden /></Link>
        </div>
        {news.length ? (
          <ul className="mt-5 divide-y divide-slate-100">
            {news.slice(0, 3).map((a) => {
              const d = new Date(a.created_at.length > 10 ? `${a.created_at.replace(" ", "T")}Z` : a.created_at);
              return (
                <li key={a.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="flex w-14 shrink-0 flex-col items-center rounded-2xl bg-navy-50 py-2 text-navy-700">
                    <span className="text-[10px] font-bold uppercase tracking-widest">{d.toLocaleDateString("en-PH", { month: "short", timeZone: "Asia/Manila" })}</span>
                    <span className="text-xl font-extrabold leading-none">{d.toLocaleDateString("en-PH", { day: "numeric", timeZone: "Asia/Manila" })}</span>
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-bold">{a.title}</h3>
                    <p className="mt-1 line-clamp-2 break-words text-sm leading-6 text-slate-600">{a.body}</p>
                    {a.event_date && (
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                        <CalendarDays className="size-3" aria-hidden />Event: {formatDate(a.event_date)}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-5 flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
            <Megaphone className="size-5 text-slate-400" aria-hidden />No announcements yet.
          </p>
        )}
      </section>
    </>
  );
}

function Stat({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-soft">
      <span className="icon-tile bg-linear-to-br from-navy-50 to-navy-100">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}

function Ring({ done, total }: { done: number; total: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-36 shrink-0 place-items-center" role="img" aria-label={`${done} of ${total} required files uploaded`}>
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="10" />
        {done > 0 && <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-gold-400)" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - done / total)} className="transition-[stroke-dashoffset] duration-1000" />}
      </svg>
      <div className="text-center">
        <p className="text-3xl font-extrabold leading-none">{done}<span className="text-lg text-navy-200">/{total}</span></p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-navy-200">Files in</p>
      </div>
    </div>
  );
}
