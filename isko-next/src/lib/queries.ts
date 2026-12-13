import "server-only";
import { all, get } from "./db";
import type { Announcement, Application, Doc } from "./constants";

export const applicationFor = (userId: number) => get<Application>("SELECT * FROM applications WHERE user_id = ?", userId);
export const documentsFor = (applicationId: number) => all<Doc>("SELECT * FROM documents WHERE application_id = ?", applicationId);
export const announcements = (limit = 100) =>
  all<Announcement>("SELECT * FROM announcements ORDER BY created_at DESC, id DESC LIMIT ?", limit);

export type ApplicationFilter = { q?: string; status?: string; program?: string };

export function applicationWhere({ q, status, program }: ApplicationFilter) {
  const clauses: string[] = [];
  const params: string[] = [];
  if (q) {
    clauses.push("(lrn || ' ' || first_name || ' ' || last_name || ' ' || email) LIKE ?");
    params.push(`%${q}%`);
  }
  if (status) { clauses.push("status = ?"); params.push(status); }
  if (program) { clauses.push("program = ?"); params.push(program); }
  return { where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
}
