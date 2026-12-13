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
      <h1 className="mt-4 text-center text-2xl">Welcome back</h1>
      <ActionForm action={login} className="mt-6 flex flex-col gap-4">
        <input type="hidden" name="next" value={next} />
        <label className="field">Username<input className="input" name="username" required autoComplete="username" /></label>
        <PasswordInput label="Password" name="password" autoComplete="current-password" />
        <button className="btn-primary">Log in</button>
      </ActionForm>
      <p className="mt-6 text-center text-sm">No account yet? <Link className="font-bold text-navy-700 underline" href={next ? `/register?next=${next}` : "/register"}>Create one</Link></p>
    </>
  );
}
