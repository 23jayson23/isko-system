"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";

type Props = { label: string; name: string; autoComplete: string; minLength?: number; meter?: boolean };

const LEVELS = [
  ["Too short", "bg-red-500"],
  ["Weak", "bg-red-500"],
  ["Fair", "bg-gold-400"],
  ["Good", "bg-emerald-500"],
  ["Strong", "bg-emerald-600"],
];

const score = (value: string) =>
  value.length < 8 ? 0 : 1 + [value.length >= 12, /[a-z]/i.test(value) && /\d/.test(value), /[^a-z0-9]/i.test(value)].filter(Boolean).length;

export function PasswordInput({ label, name, autoComplete, minLength, meter }: Props) {
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");
  const [word, color] = LEVELS[score(value)];
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input id={name} className="input pl-10 pr-12" name={name} type={visible ? "text" : "password"} required minLength={minLength} autoComplete={autoComplete} onChange={(e) => setValue(e.target.value)} />
        <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} aria-label={`Show ${label.toLowerCase()} text`}
          className="absolute inset-y-0 right-1 grid w-10 cursor-pointer place-items-center rounded-lg text-slate-400 hover:text-navy-700">
          <Icon className="size-4" aria-hidden />
        </button>
      </div>
      {meter && value && (
        <div aria-live="polite" className="flex items-center gap-3 text-xs font-medium text-slate-500">
          <div className="flex flex-1 gap-1" aria-hidden>
            {[1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= Math.max(score(value), 1) ? color : "bg-slate-200"}`} />)}
          </div>
          {word}
        </div>
      )}
    </div>
  );
}
