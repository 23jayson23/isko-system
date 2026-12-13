"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { COURSES, PROGRAMS } from "@/lib/constants";
import { Empty } from "./ui";

const SECTORS = ["All", ...new Set(COURSES.map((c) => c.sector))];

export function ProgramExplorer() {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All");
  const needle = query.trim().toLowerCase();
  const programs = PROGRAMS.filter((p) => `${p.code} ${p.name} ${p.description}`.toLowerCase().includes(needle));
  const courses = COURSES.filter((c) => (sector === "All" || c.sector === sector) && c.name.toLowerCase().includes(needle));

  return (
    <>
      <label className="field max-w-md">
        Search programs and courses
        <input className="input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “barista” or “TWSP”" />
      </label>

      <section>
        <h2 className="text-xl">Scholarship programs</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((p) => (
            <article key={p.code} className="card flex flex-col overflow-hidden p-0 sm:p-0">
              <Image src={p.image} alt="" width={400} height={220} className="h-44 w-full object-cover" />
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-bold text-amber-700">{p.code}</p>
                <h3 className="mt-1 font-bold text-navy-700">{p.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{p.description}</p>
                <Link href="/apply" className="btn-outline mt-4 self-start">Apply for {p.code}</Link>
              </div>
            </article>
          ))}
        </div>
        {!programs.length && <Empty>No program matches your search.</Empty>}
      </section>

      <section>
        <h2 className="text-xl">Courses</h2>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by sector">
          {SECTORS.map((s) => (
            <button key={s} type="button" aria-pressed={s === sector} onClick={() => setSector(s)}
              className="btn-outline aria-pressed:border-navy-700 aria-pressed:bg-navy-700 aria-pressed:text-white">{s}</button>
          ))}
        </div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <li key={c.name} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold">
              {c.name}<span className="block text-xs font-normal text-slate-500">{c.sector}</span>
            </li>
          ))}
        </ul>
        {!courses.length && <Empty>No course matches your search.</Empty>}
      </section>
    </>
  );
}
