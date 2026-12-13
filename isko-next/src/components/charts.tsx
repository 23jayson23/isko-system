export type Datum = { label: string; value: number };

const Tip = ({ children }: { children: React.ReactNode }) => (
  <span className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white group-hover:block group-focus:block">
    {children}
  </span>
);

/** Horizontal bars: one series, so one hue and no legend. */
export function BarList({ data }: { data: Datum[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="flex flex-col gap-3">
      {data.map((d) => (
        <li key={d.label} tabIndex={0} className="group relative grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
          <Tip>{d.label}: {d.value}</Tip>
          <span className="col-span-2 text-xs text-slate-600">{d.label}</span>
          <span className="h-3"><span className="block h-full rounded-r bg-navy-600 group-hover:bg-navy-900" style={{ width: `${(d.value / max) * 100}%` }} /></span>
          <span className="w-8 text-right text-sm font-bold tabular-nums">{d.value}</span>
        </li>
      ))}
    </ul>
  );
}

export function Columns({ data, caption }: { data: Datum[]; caption: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <figure>
      <div className="flex h-48 items-end gap-0.5 border-b border-slate-300 pt-6">
        {data.map((d) => (
          <div key={d.label} tabIndex={0} className="group relative flex h-full flex-1 flex-col items-center justify-end">
            <Tip>{d.label}: {d.value}</Tip>
            {d.value === max && d.value > 0 && <span className="text-xs font-bold">{d.value}</span>}
            <div className="w-full max-w-6 rounded-t bg-navy-600 group-hover:bg-navy-900" style={{ height: `${(d.value / max) * 85}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-0.5 text-center text-[11px] text-slate-500">
        {data.map((d) => <span key={d.label} className="flex-1 truncate">{d.label.slice(0, 3)}</span>)}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-navy-700">View as table</summary>
        <table className="table mt-2">
          <caption className="sr-only">{caption}</caption>
          <thead><tr><th>Month</th><th>Applications</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.label}><td>{d.label}</td><td>{d.value}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
