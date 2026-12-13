"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/lib/form";

type Props = {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
  confirm?: string;
  resetOnSuccess?: boolean;
};

export function ActionForm({ action, children, className, confirm, resetOnSuccess }: Props) {
  const [state, dispatch, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      // Submitting by hand keeps the typed values when the server returns an error.
      onSubmit={(event) => {
        event.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      <fieldset disabled={pending} className={className}>
        {children}
        {state.error && <p role="alert" className="col-span-full rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{state.error}</p>}
        {state.ok && <p role="status" className="col-span-full rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{state.ok}</p>}
      </fieldset>
    </form>
  );
}
