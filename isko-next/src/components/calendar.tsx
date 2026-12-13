"use client";

import { useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function Calendar({ today, events }: { today: string; events: { date: string; title: string }[] }) {
  const [year0, month0] = today.split("-").map(Number);
  const [offset, setOffset] = useState(0);
  const first = new Date(year0, month0 - 1 + offset, 1);
  const year = first.getFullYear();
  const month = first.getMonth();
  const days = new Date(year, month + 1, 0).getDate();
  const prefix = `${year}-${pad(month + 1)}-`;
  const upcoming = events.filter((e) => e.date.startsWith(prefix)).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <section className="card" aria-label="Calendar">
      <div className="flex items-center justify-between">
        <button type="button" className="btn-outline px-3 py-1" onClick={() => setOffset(offset - 1)} aria-label="Previous month">‹</button>
        <h2 className="font-sans text-base font-bold" aria-live="polite">
          {first.toLocaleDateString("en-PH", { month: "long", year: "numeric" })}
        </h2>
        <button type="button" className="btn-outline px-3 py-1" onClick={() => setOffset(offset + 1)} aria-label="Next month">›</button>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-sm">
        {WEEKDAYS.map((d) => <span key={d} className="text-xs font-bold text-slate-400">{d}</span>)}
        {Array.from({ length: first.getDay() }, (_, i) => <span key={`blank-${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const date = `${prefix}${pad(i + 1)}`;
          const event = events.find((e) => e.date === date);
          return (
            <span key={date} title={event?.title}
              className={`grid aspect-square place-items-center rounded-full ${date === today ? "bg-navy-700 font-bold text-white" : event ? "bg-gold-400 font-bold text-navy-900" : ""}`}>
              {i + 1}
            </span>
          );
        })}
      </div>
      {upcoming.length > 0 && (
        <ul className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-sm">
          {upcoming.map((e, i) => <li key={i}><b>{Number(e.date.slice(8))}</b> · {e.title}</li>)}
        </ul>
      )}
    </section>
  );
}
