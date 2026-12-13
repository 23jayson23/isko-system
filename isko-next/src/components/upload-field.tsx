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
    <div className={`rounded-2xl border p-3 transition ${picked ? "border-gold-400 bg-amber-50/60" : saved ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200"}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-slate-800">{label}{!required && <span className="font-normal text-slate-500"> (optional)</span>}</p>
        {saved && <CircleCheck className="size-5 shrink-0 text-emerald-600" aria-label="Uploaded" />}
      </div>
      {!locked && (
        <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-3 transition hover:border-navy-600 hover:bg-navy-50 focus-within:ring-4 focus-within:ring-navy-100">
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
      {saved && <p className="mt-2 text-xs"><a className="break-all font-medium text-emerald-800 underline" href={`/api/files/${saved.id}`} target="_blank">{saved.original_name}</a></p>}
    </div>
  );
}
