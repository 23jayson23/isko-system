import { Banknote, CalendarDays, Check, CircleAlert, CircleCheck, Clock, Inbox, PencilLine } from "lucide-react";
import { formatDate, STATUSES, type Announcement, type Status } from "@/lib/constants";

export function PageTitle({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">{intro}</p>}
      </div>
      {children}
    </header>
  );
}

const STATUS_STYLE = {
  submitted: ["bg-navy-50 text-navy-700 ring-navy-200", Clock],
  approved: ["bg-emerald-50 text-emerald-800 ring-emerald-200", CircleCheck],
  accounting: ["bg-amber-50 text-amber-900 ring-amber-200", Banknote],
  paid: ["bg-emerald-600 text-white ring-emerald-600", Check],
  rejected: ["bg-red-50 text-red-800 ring-red-200", CircleAlert],
} as const;

export function StatusBadge({ status }: { status: Status }) {
  const [style, Icon] = STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${style}`}>
      <Icon className="size-3.5" aria-hidden />{STATUSES[status]}
    </span>
  );
}

export function AnnouncementItem({ item, children }: { item: Announcement; children?: React.ReactNode }) {
  return (
    <article className="card">
      <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
        {formatDate(item.created_at)}
        {item.event_date && (
          <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-1 text-amber-900">
            <CalendarDays className="size-3" aria-hidden />Event: {formatDate(item.event_date)}
          </span>
        )}
      </p>
      <h3 className="mt-3 text-lg font-bold">{item.title}</h3>
      <p className="mt-2 whitespace-pre-line break-words text-sm leading-7 text-slate-600">{item.body}</p>
      {children}
    </article>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center text-sm text-slate-500">
      <span className="icon-tile"><Inbox className="size-5" aria-hidden /></span>
      {children}
    </div>
  );
}

const STEPS = [
  ["Form submitted", PencilLine],
  ["Form approved", CircleCheck],
  ["With accounting", Clock],
  ["Payout", Banknote],
] as const;
const STEP_OF: Record<Status, number> = { submitted: 1, approved: 2, accounting: 3, paid: 4, rejected: 0 };

export function ProgressTracker({ status }: { status?: Status }) {
  const reached = status ? STEP_OF[status] : 0;
  return (
    <ol className="grid grid-cols-4">
      {STEPS.map(([label, Icon], i) => {
        // A paid-out application has finished every step, payout included.
        const done = i + 1 < reached || status === "paid";
        const current = !done && i + 1 === reached;
        return (
          <li key={label} aria-current={current ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center">
            {i > 0 && (
              <span aria-hidden className="absolute right-1/2 top-6 h-1 w-full -translate-y-1/2 overflow-hidden rounded-full bg-slate-100">
                <span className={`block h-full bg-linear-to-r from-navy-600 to-navy-800 transition-all duration-700 ${i < reached ? "w-full" : "w-0"}`} />
              </span>
            )}
            <span className="relative z-10 grid size-12 place-items-center">
              {current && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-gold-300/50 [animation-duration:2.4s] motion-reduce:hidden" />}
              <span className={`relative grid size-12 place-items-center rounded-full border-4 transition ${
                done ? "border-white bg-navy-700 text-white shadow-md shadow-navy-900/20"
                  : current ? "border-gold-300 bg-navy-800 text-white shadow-lg shadow-gold-500/30"
                    : "border-white bg-slate-100 text-slate-400"}`}>
                {done ? <Check className="size-5" strokeWidth={3} aria-hidden /> : <Icon className="size-[18px]" aria-hidden />}
              </span>
            </span>
            <span className={`mt-1 px-1 text-xs font-bold sm:text-sm ${i < reached ? "text-navy-900" : "text-slate-400"}`}>{label}</span>
            <span className={`hidden text-[11px] font-semibold uppercase tracking-wider sm:block ${done ? "text-emerald-600" : current ? "text-amber-700" : "text-slate-300"}`}>
              {done ? "Done" : current ? "In progress" : "Up next"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
