import { changePassword } from "@/actions/auth";
import { ActionForm } from "./action-form";
import { PageTitle } from "./ui";

export function PasswordSettings() {
  return (
    <>
      <PageTitle title="Settings" />
      <ActionForm action={changePassword} resetOnSuccess className="card flex max-w-md flex-col gap-4">
        <h2 className="font-sans text-base font-bold">Change password</h2>
        <label className="field">Current password<input className="input" type="password" name="current" required autoComplete="current-password" /></label>
        <label className="field">New password<input className="input" type="password" name="password" required minLength={8} autoComplete="new-password" /></label>
        <label className="field">Re-enter new password<input className="input" type="password" name="confirm" required minLength={8} autoComplete="new-password" /></label>
        <button className="btn-primary self-start">Save password</button>
      </ActionForm>
    </>
  );
}
