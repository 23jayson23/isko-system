"use client";

import { CircleCheck, CloudUpload, FileText } from "lucide-react";
import { useState } from "react";
import { MAX_FILE_BYTES, MAX_FILE_LABEL } from "@/lib/constants";

type Props = { name: string; label: string; required: boolean; locked: boolean; saved?: { id: number; original_name: string } };

export function UploadField({ name, label, required, locked, saved }: Props) {
  const [picked, setPicked] = useState<{ name: string; url?: string } | null>(null);
  const [error, setError] = useState("");

  const choose = (input: HTMLInputElement) => {
    const file = input.files?.[0];
    setError("");
    if (picked?.url) URL.revokeObjectURL(picked.url);
    if (!file) return setPicked(null);
    if (file.size > MAX_FILE_BYTES) {
      input.value = "";
      setPicked(null);
      return setError(`That file is larger than ${MAX_FILE_LABEL}. Choose a smaller one.`);
    }
    setPicked({ name: file.name, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined });
  };

  return (
    <div className={`flex flex-col rounded-2xl border p-4 transition duration-300 hover:shadow-soft ${picked ? "border-gold-400 bg-amber-50/60" : saved ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200 bg-white"}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-bold leading-5 text-navy-900">{label}</p>
        {picked ? (
          <span className="shrink-0 rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">Ready</span>
        ) : saved ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
            <CircleCheck className="size-3" aria-hidden />Uploaded
          </span>
        ) : (
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${required ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-500"}`}>
            {required ? "Required" : "Optional"}
          </span>
        )}
      </div>
      {!locked && (
        <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white/80 p-3 transition hover:border-navy-600 hover:bg-navy-50 focus-within:ring-4 focus-within:ring-navy-100">
          {picked?.url ? (
            // eslint-disable-next-line @next/next/no-img-element -- local preview before upload
            <img src={picked.url} alt="" className="size-10 rounded-lg object-cover" />
          ) : (
            <span className="icon-tile size-10 rounded-lg">{picked ? <FileText className="size-5" aria-hidden /> : <CloudUpload className="size-5" aria-hidden />}</span>
          )}
          <span className="min-w-0 text-xs">
            <span className="block truncate font-bold text-navy-700">{picked ? picked.name : saved ? "Replace file" : "Choose or drop a file"}</span>
            <span className="text-slate-500">{picked ? "Ready. Press Save below." : "PNG, JPG or PDF"}</span>
          </span>
          {/* The invisible input covers the box, so dropping a file onto it works. */}
          <span className="sr-only">{label}</span>
          <input type="file" name={name} accept=".png,.jpg,.jpeg,.pdf" className="sr-only" onChange={(e) => choose(e.target)}
            ref={(input) => {
              const zone = input?.parentElement;
              if (!input || !zone) return;
              zone.ondragover = (e) => e.preventDefault();
              zone.ondrop = (e) => {
                e.preventDefault();
                if (!e.dataTransfer?.files.length) return;
                input.files = e.dataTransfer.files;
                choose(input);
              };
            }} />
        </label>
      )}
      {error && <p role="alert" className="mt-2 text-xs font-medium text-red-700">{error}</p>}
      {saved && (
        <a className="mt-2 inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline" href={`/api/files/${saved.id}`} target="_blank">
          <FileText className="size-3.5 shrink-0" aria-hidden /><span className="truncate">{saved.original_name}</span>
        </a>
      )}
    </div>
  );
}
