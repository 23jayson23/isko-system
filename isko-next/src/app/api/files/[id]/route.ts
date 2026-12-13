import { readFile } from "node:fs/promises";
import path from "node:path";
import { getUser } from "@/lib/auth";
import { get } from "@/lib/db";
import { UPLOAD_DIR } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Sign in first.", { status: 401 });
  const doc = get<{ stored_name: string; mime: string; user_id: number | null }>(
    `SELECT d.stored_name, d.mime, a.user_id FROM documents d
     JOIN applications a ON a.id = d.application_id WHERE d.id = ?`,
    Number((await params).id),
  );
  // Same answer for "missing" and "not yours", so ids cannot be probed.
  if (!doc || (user.role !== "admin" && doc.user_id !== user.id)) return new Response("Not found.", { status: 404 });
  const bytes = await readFile(path.join(UPLOAD_DIR, path.basename(doc.stored_name)));
  return new Response(bytes, {
    headers: { "Content-Type": doc.mime, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
