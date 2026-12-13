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
      <h1 className="mt-4 text-center text-2xl">Create your account</h1>
      <ActionForm action={register} className="mt-6 flex flex-col gap-4">
        <input type="hidden" name="next" value={next} />
        <label className="field">Username<input className="input" name="username" required minLength={3} maxLength={30} autoComplete="username" /></label>
        <PasswordInput label="Password (8 characters or more)" name="password" autoComplete="new-password" minLength={8} meter />
        <PasswordInput label="Re-enter password" name="confirm" autoComplete="new-password" minLength={8} />
        <button className="btn-primary">Create account</button>
      </ActionForm>
      <p className="mt-6 text-center text-sm">Already have an account? <Link className="font-bold text-navy-700 underline" href={next ? `/login?next=${next}` : "/login"}>Log in</Link></p>
    </>
  );
}
