"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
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
  const monthShort = first.toLocaleDateString("en-PH", { month: "short" });

  return (
    <section className="card" aria-label="Calendar">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="eyebrow">Schedule</p>
          <h2 className="mt-1 font-sans text-lg font-bold" aria-live="polite">
            {first.toLocaleDateString("en-PH", { month: "long", year: "numeric" })}
          </h2>
        </div>
        <div className="flex gap-1.5">
          <button type="button" className="grid size-9 cursor-pointer place-items-center rounded-full border border-slate-200 text-navy-700 transition hover:border-navy-200 hover:bg-navy-50" onClick={() => setOffset(offset - 1)} aria-label="Previous month">
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button type="button" className="grid size-9 cursor-pointer place-items-center rounded-full border border-slate-200 text-navy-700 transition hover:border-navy-200 hover:bg-navy-50" onClick={() => setOffset(offset + 1)} aria-label="Next month">
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-7 gap-1 text-center text-sm">
        {WEEKDAYS.map((d) => <span key={d} className="pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">{d}</span>)}
        {Array.from({ length: first.getDay() }, (_, i) => <span key={`blank-${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const date = `${prefix}${pad(i + 1)}`;
          const event = events.find((e) => e.date === date);
          const isToday = date === today;
          return (
            <span key={date} title={event?.title}
              className={`relative grid aspect-square place-items-center rounded-xl font-medium transition ${
                isToday ? "bg-navy-700 font-bold text-white shadow-md shadow-navy-900/25"
                  : event ? "bg-gold-100 font-bold text-amber-900"
                    : "text-slate-600 hover:bg-slate-50"}`}>
              {i + 1}
              {event && <span aria-hidden className={`absolute bottom-1 size-1 rounded-full ${isToday ? "bg-gold-300" : "bg-gold-500"}`} />}
            </span>
          );
        })}
      </div>
      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">This month</p>
        {upcoming.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {upcoming.map((e, i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl bg-slate-50 p-2 pr-3 text-sm">
                <span className="flex w-11 shrink-0 flex-col items-center rounded-lg bg-white py-1 shadow-xs ring-1 ring-slate-200">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-amber-700">{monthShort}</span>
                  <span className="text-base font-extrabold leading-none text-navy-900">{Number(e.date.slice(8))}</span>
                </span>
                <span className="min-w-0 truncate font-semibold text-navy-900" title={e.title}>{e.title}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-500">No events scheduled.</p>
        )}
      </div>
    </section>
  );
}
