import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { submitApplication } from "@/actions/application";
import { ActionForm } from "@/components/action-form";
import { PageTitle, StatusBadge } from "@/components/ui";
import { getUser } from "@/lib/auth";
import { PROGRAMS } from "@/lib/constants";
import { applicationFor } from "@/lib/queries";

export const metadata = { title: "Apply for a scholarship" };

const REQUIREMENTS = [
  "Barangay indigency certificate (photocopy)",
  "Any ID, preferably with signature, with 3 specimen signatures (2 copies)",
  "“Practicing COVID-19 Preventive Measures in the Workplace” certificate from e-TESDA",
  "“Performing Solid Waste Management in the Workplace” certificate from e-TESDA",
  "BSRS account",
];

export default async function ApplyPage() {
  const user = await getUser();
  if (!user) redirect("/register?next=/apply");
  if (user.role === "admin") redirect("/admin/applications");
  const app = applicationFor(user.id);
  const editable = !app || app.status === "submitted" || app.status === "rejected";

  const field = (name: keyof NonNullable<typeof app>, label: string, placeholder: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field">
      {label}
      <input className="input" name={name} placeholder={placeholder} required defaultValue={String(app?.[name] ?? "")} {...props} />
    </label>
  );
  const select = (name: "gender" | "civil_status", label: string, options: string[]) => (
    <label className="field">
      {label}
      <select className="input" name={name} required defaultValue={app?.[name] ?? ""}>
        <option value="" disabled>Choose…</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <div className="shell grid items-start gap-6 pt-10 lg:grid-cols-[1fr_2fr]">
      <aside className="card bg-navy-50">
        <Image src="/images/logo-title.png" alt="" width={140} height={100} className="h-auto w-28" />
        <h2 className="mt-4 text-base">Scholarship requirements</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {REQUIREMENTS.map((r) => <li key={r} className="flex gap-2"><span aria-hidden className="text-gold-500">◆</span>{r}</li>)}
        </ul>
        <p className="mt-4 text-sm">You can upload these from your dashboard after sending the form.</p>
      </aside>

      {editable ? (
        <section className="card">
          <PageTitle title="Application form" intro={app ? "Update your details and send the form again." : "Please enter your information."} />
          {app?.status === "rejected" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800"><b>Please revise:</b> {app.remarks}</p>}
          <ActionForm action={submitApplication} className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="col-span-full">{field("lrn", "ID / School / LRN number", "102072893621", { inputMode: "numeric", maxLength: 20 })}</div>
            {field("first_name", "First name", "Juan", { autoComplete: "given-name" })}
            {field("middle_name", "Middle name (optional)", "Mercado", { required: false, autoComplete: "additional-name" })}
            {field("last_name", "Last name", "Dela Cruz", { autoComplete: "family-name" })}
            {field("province", "Province", "Bulacan")}
            {field("municipality", "Municipality", "Malolos")}
            {field("barangay", "Barangay", "Pinagbakahan")}
            {field("email", "Email", "juandelacruz@example.com", { type: "email", autoComplete: "email" })}
            {field("phone", "Mobile number", "0924-490-9999", { type: "tel", autoComplete: "tel" })}
            {select("gender", "Gender", ["Male", "Female"])}
            {select("civil_status", "Civil status", ["Single", "Married", "Widowed", "Separated"])}
            <label className="field sm:col-span-2">
              Program
              <select className="input" name="program" required defaultValue={app?.program ?? ""}>
                <option value="" disabled>Choose a program…</option>
                {PROGRAMS.map((p) => <option key={p.code} value={p.code}>{p.name} ({p.code})</option>)}
              </select>
            </label>
            <label className="col-span-full flex items-start gap-3 text-sm">
              <input type="checkbox" name="consent" required className="mt-1 size-4 accent-navy-700" />
              <span>I agree that the scholarship office may collect and use this information to process my application, as described under the Data Privacy Act of 2012 (RA 10173).</span>
            </label>
            <div className="col-span-full flex justify-end gap-3">
              <Link href="/dashboard" className="btn-outline">Cancel</Link>
              <button className="btn-primary">{app ? "Send again" : "Submit application"}</button>
            </div>
          </ActionForm>
        </section>
      ) : (
        <section className="card space-y-4">
          <PageTitle title="Application sent" intro="Your application is being processed, so the form is locked." />
          <StatusBadge status={app.status} />
          <p><Link href="/dashboard" className="btn-primary">Go to my dashboard</Link></p>
        </section>
      )}
    </div>
  );
}
