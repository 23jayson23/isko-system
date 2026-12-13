"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { FormState } from "@/lib/form";

type Props = {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
  /** When set, the person must confirm in a dialog before the form is sent. */
  confirm?: string;
  resetOnSuccess?: boolean;
  /** Combined size allowed for all chosen files. */
  maxUploadBytes?: number;
};

const reveal = (node: HTMLElement | null) => node?.scrollIntoView({ block: "nearest" });

export function ActionForm({ action, children, className, confirm, resetOnSuccess, maxUploadBytes }: Props) {
  const [state, dispatch, pending] = useActionState(action, {});
  const [tooLarge, setTooLarge] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const send = () => {
    const data = new FormData(form.current!);
    if (maxUploadBytes) {
      const size = [...data.values()].reduce((sum, value) => sum + (value instanceof File ? value.size : 0), 0);
      const limit = Math.floor(maxUploadBytes / 1024 / 1024);
      if (size > maxUploadBytes) return setTooLarge(`Those files are over ${limit} MB together. Save them a few at a time.`);
      setTooLarge("");
    }
    startTransition(() => dispatch(data));
  };

  useEffect(() => {
    if (state.ok && resetOnSuccess) form.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={form}
      // Submitting by hand keeps the typed values when the server returns an error.
      onSubmit={(event) => {
        event.preventDefault();
        if (confirm) dialog.current?.showModal();
        else send();
      }}
    >
      <fieldset disabled={pending} className={className}>
        {children}
        {(tooLarge || state.error) && (
          <p ref={reveal} role="alert" className="col-span-full flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />{tooLarge || state.error}
          </p>
        )}
        {!tooLarge && state.ok && (
          <p ref={reveal} role="status" className="col-span-full flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />{state.ok}
          </p>
        )}
      </fieldset>
      {confirm && (
        <dialog ref={dialog} className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-3xl p-6 shadow-lift backdrop:bg-navy-900/60 backdrop:backdrop-blur-sm">
          <h2 className="text-lg">Are you sure?</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{confirm}</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" className="btn-outline" onClick={() => dialog.current?.close()}>Cancel</button>
            <button type="button" className="btn bg-red-600 text-white hover:bg-red-700" onClick={() => { dialog.current?.close(); send(); }}>Yes, continue</button>
          </div>
        </dialog>
      )}
    </form>
  );
}
