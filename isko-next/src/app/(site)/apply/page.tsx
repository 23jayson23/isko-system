import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageTitle, StatusBadge } from "@/components/ui";
import { getUser } from "@/lib/auth";
import { applicationFor } from "@/lib/queries";
import { ApplyWizard } from "./wizard";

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
  const app = await applicationFor(user.id);
  const editable = !app || app.status === "submitted" || app.status === "rejected";

  return (
    <div className="shell grid items-start gap-6 pt-10 lg:grid-cols-[1fr_2fr]">
      <aside className="card bg-navy-50 lg:sticky lg:top-24">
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
          <ApplyWizard isEdit={!!app} values={Object.fromEntries(Object.entries(app ?? {}).map(([k, v]) => [k, String(v ?? "")]))} />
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
