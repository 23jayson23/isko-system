import { formatDate, STATUSES, type Announcement, type Status } from "@/lib/constants";

export function PageTitle({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl sm:text-3xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-slate-600">{intro}</p>}
      </div>
      {children}
    </header>
  );
}

const STATUS_STYLE: Record<Status, [string, string]> = {
  submitted: ["bg-navy-50 text-navy-700", "●"],
  approved: ["bg-emerald-50 text-emerald-800", "✓"],
  accounting: ["bg-gold-100 text-amber-900", "◐"],
  paid: ["bg-emerald-100 text-emerald-900", "★"],
  rejected: ["bg-red-50 text-red-800", "!"],
};

export function StatusBadge({ status }: { status: Status }) {
  const [style, icon] = STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${style}`}>
      <span aria-hidden>{icon}</span>
      {STATUSES[status]}
    </span>
  );
}

export function AnnouncementItem({ item, children }: { item: Announcement; children?: React.ReactNode }) {
  return (
    <article className="card">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {formatDate(item.created_at)}
        {item.event_date && <span className="ml-2 rounded-full bg-gold-100 px-2 py-0.5 text-amber-900">Event: {formatDate(item.event_date)}</span>}
      </p>
      <h3 className="mt-2 text-lg font-bold text-navy-700">{item.title}</h3>
      <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-600">{item.body}</p>
      {children}
    </article>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">{children}</p>;
}

const STEPS = ["Form submitted", "Form approved", "With accounting", "Payout"];
const STEP_OF: Record<Status, number> = { submitted: 1, approved: 2, accounting: 3, paid: 4, rejected: 0 };

export function ProgressTracker({ status }: { status?: Status }) {
  const reached = status ? STEP_OF[status] : 0;
  return (
    <ol className="grid grid-cols-4 gap-2">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i + 1 === reached ? "step" : undefined} className="flex flex-col items-center gap-2 text-center">
          <div className={`h-2 w-full rounded-full ${i < reached ? "bg-gold-400" : "bg-slate-200"}`} />
          <span className={`grid size-10 place-items-center rounded-full text-sm font-bold ${i < reached ? "bg-navy-700 text-white" : "bg-slate-100 text-slate-500"}`}>
            {i < reached ? "✓" : i + 1}
          </span>
          <span className="text-xs font-semibold text-slate-600">{label}</span>
        </li>
      ))}
    </ol>
  );
}
