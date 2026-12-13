"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { submitApplication } from "@/actions/application";
import { ActionForm } from "@/components/action-form";
import { PROGRAMS, programName } from "@/lib/constants";

const STEPS = ["About you", "Contact", "Program", "Review"];
const LAST = STEPS.length - 1;

const REVIEW = [
  ["lrn", "ID / LRN number", 0], ["first_name", "First name", 0], ["middle_name", "Middle name", 0], ["last_name", "Last name", 0],
  ["gender", "Gender", 0], ["civil_status", "Civil status", 0], ["email", "Email", 1], ["phone", "Mobile number", 1],
  ["barangay", "Barangay", 1], ["municipality", "Municipality", 1], ["province", "Province", 1], ["program", "Program", 2],
] as const;

export function ApplyWizard({ values, isEdit }: { values: Record<string, string>; isEdit: boolean }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const top = useRef<HTMLDivElement>(null);

  const go = (target: number) => {
    setStep(target);
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "nearest" }));
  };

  const next = () => {
    const controls = panels.current[step]!.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select");
    for (const control of controls) if (!control.reportValidity()) return;
    if (step + 1 === LAST) {
      const data = new FormData(panels.current[step]!.closest("form")!);
      setAnswers(Object.fromEntries(REVIEW.map(([name]) => [name, String(data.get(name) ?? "").trim()])));
    }
    go(step + 1);
  };

  const field = (name: string, label: string, placeholder: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field">
      {label}
      <input className="input" name={name} placeholder={placeholder} required defaultValue={values[name] ?? ""} {...props} />
    </label>
  );
  const select = (name: string, label: string, options: string[]) => (
    <label className="field">
      {label}
      <select className="input" name={name} required defaultValue={values[name] ?? ""}>
        <option value="" disabled>Choose…</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
  const panel = (i: number) => ({
    ref: (node: HTMLDivElement | null) => { panels.current[i] = node; },
    hidden: step !== i,
  });

  return (
    <div
      ref={top}
      className="scroll-mt-28"
      // Enter moves to the next step instead of sending a half-filled form.
      onKeyDown={(e) => {
        if (e.key === "Enter" && step < LAST && e.target instanceof HTMLInputElement) {
          e.preventDefault();
          next();
        }
      }}
    >
      <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Progress">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined}>
            <div className={`h-1.5 rounded-full transition-colors duration-500 ${i <= step ? "bg-gold-400" : "bg-slate-200"}`} />
            <p className={`mt-2 flex items-center gap-1 text-xs font-semibold ${i <= step ? "text-navy-900" : "text-slate-400"}`}>
              {i < step && <Check className="size-3.5 text-emerald-600" aria-hidden />}{label}
            </p>
          </li>
        ))}
      </ol>

      <ActionForm action={submitApplication} className="mt-7">
        <div {...panel(0)}>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="col-span-full">{field("lrn", "ID / School / LRN number", "102072893621", { inputMode: "numeric", maxLength: 20, pattern: "[0-9\\-]{6,20}", title: "6 to 20 digits" })}</div>
            {field("first_name", "First name", "Juan", { autoComplete: "given-name" })}
            {field("middle_name", "Middle name (optional)", "Mercado", { required: false, autoComplete: "additional-name" })}
            {field("last_name", "Last name", "Dela Cruz", { autoComplete: "family-name" })}
            {select("gender", "Gender", ["Male", "Female"])}
            {select("civil_status", "Civil status", ["Single", "Married", "Widowed", "Separated"])}
          </div>
        </div>

        <div {...panel(1)}>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("email", "Email", "juandelacruz@example.com", { type: "email", autoComplete: "email" })}
            {field("phone", "Mobile number", "0924-490-9999", { type: "tel", autoComplete: "tel", pattern: "(09|\\+639)[0-9]{2}[\\- ]?[0-9]{3}[\\- ]?[0-9]{4}", title: "A mobile number like 0924-490-9999" })}
            {field("barangay", "Barangay", "Pinagbakahan")}
            {field("municipality", "Municipality", "Malolos")}
            {field("province", "Province", "Bulacan")}
          </div>
        </div>

        <div {...panel(2)}>
          <fieldset>
            <legend className="text-sm font-semibold">Choose your program</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {PROGRAMS.map((p) => (
                <label key={p.code} className="flex cursor-pointer gap-3 rounded-2xl border border-slate-200 p-4 transition hover:border-navy-200 has-checked:border-navy-700 has-checked:bg-navy-50 has-checked:ring-1 has-checked:ring-navy-700">
                  <input type="radio" name="program" value={p.code} required defaultChecked={values.program === p.code} className="mt-1 size-4 shrink-0 accent-navy-700" />
                  <span>
                    <span className="block text-sm font-bold text-navy-900">{p.name}</span>
                    <span className="mt-1 block text-xs leading-5 text-slate-500">{p.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div {...panel(LAST)}>
          <div className="space-y-4">
            {STEPS.slice(0, LAST).map((label, group) => (
              <section key={label} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">{label}</h3>
                  <button type="button" className="cursor-pointer text-sm font-bold text-navy-700 underline" onClick={() => go(group)}>Edit<span className="sr-only"> {label}</span></button>
                </div>
                <dl className="mt-2 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
                  {REVIEW.filter(([, , g]) => g === group).map(([name, title]) => (
                    <div key={name}>
                      <dt className="text-xs text-slate-500">{title}</dt>
                      <dd className="break-words font-semibold text-navy-900">{(name === "program" ? programName(answers[name] ?? "") : answers[name]) || "Not given"}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
            <label className="flex items-start gap-3 rounded-2xl bg-navy-50 p-4 text-sm leading-6">
              <input type="checkbox" name="consent" required className="mt-1 size-4 shrink-0 accent-navy-700" />
              <span>I agree that the scholarship office may collect and use this information to process my application, as described under the Data Privacy Act of 2012 (RA 10173).</span>
            </label>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
          {step === 0 ? (
            <Link href="/dashboard" className="btn-outline">Cancel</Link>
          ) : (
            <button type="button" className="btn-outline" onClick={() => go(step - 1)}><ArrowLeft className="size-4" aria-hidden />Back</button>
          )}
          {/* Separate keys stop the click that reveals "Submit" from also pressing it. */}
          {step < LAST ? (
            <button key="next" type="button" className="btn-primary" onClick={next}>Continue<ArrowRight className="size-4" aria-hidden /></button>
          ) : (
            <button key="send" className="btn-gold">{isEdit ? "Send again" : "Submit application"}</button>
          )}
        </div>
      </ActionForm>
    </div>
  );
}
