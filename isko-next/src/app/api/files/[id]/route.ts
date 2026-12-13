import { getUser } from "@/lib/auth";
import { get } from "@/lib/db";
import { readUpload } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Sign in first.", { status: 401 });
  const doc = await get<{ stored_name: string; mime: string; user_id: number | null }>(
    `SELECT d.stored_name, d.mime, a.user_id FROM documents d
     JOIN applications a ON a.id = d.application_id WHERE d.id = ?`,
    Number((await params).id),
  );
  // Same answer for "missing" and "not yours", so ids cannot be probed.
  if (!doc || (user.role !== "admin" && doc.user_id !== user.id)) return new Response("Not found.", { status: 404 });
  const bytes = await readUpload(doc.stored_name);
  if (!bytes) return new Response("Not found.", { status: 404 });
  return new Response(bytes, {
    headers: { "Content-Type": doc.mime, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
