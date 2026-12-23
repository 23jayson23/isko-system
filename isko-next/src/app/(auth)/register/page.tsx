import { ArrowRight, User } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { register } from "@/actions/auth";
import { ActionForm } from "@/components/action-form";
import { PasswordInput } from "@/components/password-input";
import { getUser } from "@/lib/auth";
import { safeNext } from "@/lib/form";

export const metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next ?? "");
  if (await getUser()) redirect(next || "/dashboard");
  return (
    <>
      <div className="mt-6 text-center">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">It takes a minute. Then you can start your application.</p>
      </div>
      <ActionForm action={register} className="mt-8 flex flex-col gap-5">
        <input type="hidden" name="next" value={next} />
        <label className="field">
          Username
          <span className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input className="input pl-10" name="username" required minLength={3} maxLength={30} autoComplete="username" placeholder="3 to 30 characters" />
          </span>
        </label>
        <PasswordInput label="Password (8 characters or more)" name="password" autoComplete="new-password" minLength={8} meter />
        <PasswordInput label="Re-enter password" name="confirm" autoComplete="new-password" minLength={8} />
        <button className="btn-primary mt-1 min-h-12 w-full text-base">Create account<ArrowRight className="size-4" aria-hidden /></button>
      </ActionForm>
      <div className="mt-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />Have an account?<span className="h-px flex-1 bg-slate-200" />
      </div>
      <Link className="btn-outline mt-5 min-h-12 w-full" href={next ? `/login?next=${next}` : "/login"}>Log in instead</Link>
    </>
  );
}
