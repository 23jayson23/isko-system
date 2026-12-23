import { ArrowRight, User } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/actions/auth";
import { ActionForm } from "@/components/action-form";
import { PasswordInput } from "@/components/password-input";
import { getUser } from "@/lib/auth";
import { safeNext } from "@/lib/form";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next ?? "");
  const user = await getUser();
  if (user) redirect(next || (user.role === "admin" ? "/admin" : "/dashboard"));
  return (
    <>
      <div className="mt-6 text-center">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500">Log in to continue your scholarship application.</p>
      </div>
      <ActionForm action={login} className="mt-8 flex flex-col gap-5">
        <input type="hidden" name="next" value={next} />
        <label className="field">
          Username
          <span className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input className="input pl-10" name="username" required autoComplete="username" placeholder="Your username" />
          </span>
        </label>
        <PasswordInput label="Password" name="password" autoComplete="current-password" />
        <button className="btn-primary mt-1 min-h-12 w-full text-base">Log in<ArrowRight className="size-4" aria-hidden /></button>
      </ActionForm>
      <div className="mt-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />New here?<span className="h-px flex-1 bg-slate-200" />
      </div>
      <Link className="btn-outline mt-5 min-h-12 w-full" href={next ? `/register?next=${next}` : "/register"}>Create an account</Link>
    </>
  );
}
