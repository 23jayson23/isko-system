"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/auth";
import { DOCUMENTS, PROGRAMS, type DocumentKind } from "@/lib/constants";
import { get, logActivity, run } from "@/lib/db";
import { text, type FormState } from "@/lib/form";
import { applicationFor, documentsFor } from "@/lib/queries";
import { removeUpload, saveUpload } from "@/lib/uploads";

const FIELDS = ["lrn", "first_name", "middle_name", "last_name", "province", "municipality", "barangay", "email", "phone", "gender", "civil_status", "program"] as const;

export async function submitApplication(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireStudent("/apply");
  const existing = await applicationFor(user.id);
  if (existing && existing.status !== "submitted" && existing.status !== "rejected") {
    return { error: "Your application is already being processed and can no longer be edited." };
  }

  const values = FIELDS.map((field) => text(data, field, 120));
  const form = Object.fromEntries(FIELDS.map((field, i) => [field, values[i]]));
  const missing = FIELDS.filter((field) => field !== "middle_name" && !form[field]);
  if (missing.length) return { error: `Please fill in: ${missing.join(", ").replaceAll("_", " ")}.` };
  if (!/^[0-9-]{6,20}$/.test(form.lrn)) return { error: "The ID or LRN number should be 6 to 20 digits." };
  if (!/^\S+@\S+\.\S+$/.test(form.email)) return { error: "Enter a valid email address." };
  if (!/^(09|\+639)\d{2}[- ]?\d{3}[- ]?\d{4}$/.test(form.phone)) return { error: "Enter a mobile number like 0924-490-9999." };
  if (!PROGRAMS.some((p) => p.code === form.program)) return { error: "Choose a program from the list." };
  if (!data.get("consent")) return { error: "Please agree to the data privacy notice." };
  if (await get("SELECT 1 AS x FROM applications WHERE lrn = ? AND user_id IS NOT ?", form.lrn, user.id)) {
    return { error: "That ID or LRN number is already used by another application." };
  }

  if (existing) {
    await run(
      `UPDATE applications SET ${FIELDS.map((f) => `${f} = ?`).join(", ")}, status = 'submitted', updated_at = datetime('now') WHERE id = ?`,
      ...values,
      existing.id,
    );
  } else {
    await run(
      `INSERT INTO applications (user_id, ${FIELDS.join(", ")}) VALUES (?, ${FIELDS.map(() => "?").join(", ")})`,
      user.id,
      ...values,
    );
  }
  await logActivity(user.username, existing ? "Updated application" : "Submitted application", form.program);
  redirect("/dashboard?submitted=1");
}

export async function uploadRequirements(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireStudent("/dashboard");
  const application = await applicationFor(user.id);
  if (!application) return { error: "Submit your application form first." };
  if (application.status === "paid") return { error: "This application is complete and its documents are locked." };

  const gwa = text(data, "gwa", 10);
  if (gwa && !/^\d{1,3}(\.\d{1,2})?$/.test(gwa)) return { error: "GWA should be a number such as 1.75 or 89.5." };

  const current = await documentsFor(application.id);
  let saved = 0;
  try {
    for (const kind of Object.keys(DOCUMENTS) as DocumentKind[]) {
      const file = data.get(kind);
      if (!(file instanceof File) || !file.size) continue;
      const { storedName, mime } = await saveUpload(file);
      await run(
        `INSERT INTO documents (application_id, kind, original_name, stored_name, mime) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (application_id, kind) DO UPDATE SET original_name = excluded.original_name,
         stored_name = excluded.stored_name, mime = excluded.mime, uploaded_at = datetime('now')`,
        application.id, kind, file.name.slice(0, 150), storedName, mime,
      );
      const replaced = current.find((doc) => doc.kind === kind);
      if (replaced) await removeUpload(replaced.stored_name);
      saved++;
    }
  } catch (error) {
    refresh();
    return { error: error instanceof Error ? error.message : "Upload failed." };
  }

  if (gwa !== application.gwa) await run("UPDATE applications SET gwa = ?, updated_at = datetime('now') WHERE id = ?", gwa, application.id);
  if (!saved && gwa === application.gwa) return { error: "Choose a file or change your GWA first." };
  if (saved) await logActivity(user.username, "Uploaded requirements", `${saved} file(s)`);
  refresh();
  return { ok: saved ? `Saved ${saved} file(s).` : "Saved your GWA." };
}
