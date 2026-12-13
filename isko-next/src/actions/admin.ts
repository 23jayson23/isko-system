"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { PROGRAMS, SEMESTERS, STATUSES, type Application } from "@/lib/constants";
import { parseCsv } from "@/lib/csv";
import { get, logActivity, run } from "@/lib/db";
import { text, type FormState } from "@/lib/form";
import { documentsFor } from "@/lib/queries";
import { removeUpload } from "@/lib/uploads";

const find = (data: FormData) => get<Application>("SELECT * FROM applications WHERE id = ?", Number(data.get("id")));
const fullName = (a: Application) => `${a.first_name} ${a.last_name}`;

export async function updateApplication(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const application = find(data);
  if (!application) return { error: "That application no longer exists." };
  const status = text(data, "status");
  const semester = text(data, "semester");
  const program = text(data, "program");
  const remarks = text(data, "remarks", 500);
  const active = data.get("active") === "1" ? 1 : 0;
  if (!(status in STATUSES) || !(semester in SEMESTERS) || !PROGRAMS.some((p) => p.code === program)) {
    return { error: "Choose values from the lists." };
  }
  if (status === "rejected" && !remarks) return { error: "Add a remark so the student knows what to fix." };
  run(
    "UPDATE applications SET status = ?, semester = ?, program = ?, remarks = ?, active = ?, updated_at = datetime('now') WHERE id = ?",
    status, semester, program, remarks, active, application.id,
  );
  logActivity(admin.username, "Updated application", `${fullName(application)}: ${STATUSES[status as keyof typeof STATUSES]}`);
  refresh();
  return { ok: "Saved." };
}

export async function deleteApplication(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const application = find(data);
  if (application) {
    const files = documentsFor(application.id);
    run("DELETE FROM applications WHERE id = ?", application.id);
    await Promise.all(files.map((file) => removeUpload(file.stored_name)));
    logActivity(admin.username, "Deleted application", fullName(application));
  }
  redirect("/admin/applications");
}

export async function importApplications(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const file = data.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Choose a CSV file." };
  if (file.size > 1024 * 1024) return { error: "The CSV file must be under 1 MB." };

  const [header, ...rows] = parseCsv(await file.text());
  const columns = header?.map((h) => h.trim().toLowerCase()) ?? [];
  const required = ["lrn", "first_name", "last_name", "program"];
  const absent = required.filter((name) => !columns.includes(name));
  if (absent.length) return { error: `The first row is missing: ${absent.join(", ")}.` };

  const optional = ["middle_name", "email", "phone", "province", "municipality", "barangay", "gender", "civil_status"];
  const fields = [...required, ...optional];
  let added = 0;
  let skipped = 0;
  for (const row of rows) {
    const value = (name: string) => (row[columns.indexOf(name)] ?? "").trim().replace(/^'(?=[=+\-@])/, "").slice(0, 120);
    const program = value("program").toUpperCase();
    if (!required.every(value) || !PROGRAMS.some((p) => p.code === program)) { skipped++; continue; }
    const result = run(
      `INSERT OR IGNORE INTO applications (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
      ...fields.map((name) => (name === "program" ? program : value(name))),
    );
    if (result.changes) added++;
    else skipped++;
  }
  logActivity(admin.username, "Imported applications", `${added} added, ${skipped} skipped`);
  refresh();
  return { ok: `${added} added. ${skipped} skipped (duplicate LRN, missing value or unknown program code).` };
}

export async function createAnnouncement(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const title = text(data, "title", 150);
  const body = text(data, "body", 4000);
  const eventDate = text(data, "event_date", 10);
  if (!title || !body) return { error: "Add a title and a message." };
  if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) return { error: "Enter a valid date." };
  run("INSERT INTO announcements (title, body, event_date) VALUES (?, ?, ?)", title, body, eventDate);
  logActivity(admin.username, "Posted announcement", title);
  refresh();
  return { ok: "Announcement posted." };
}

export async function deleteAnnouncement(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  run("DELETE FROM announcements WHERE id = ?", Number(data.get("id")));
  logActivity(admin.username, "Deleted announcement");
  refresh();
  return {};
}
