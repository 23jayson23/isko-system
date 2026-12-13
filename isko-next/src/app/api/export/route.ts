import { getUser } from "@/lib/auth";
import { SEMESTERS, STATUSES, type Application } from "@/lib/constants";
import { toCsv } from "@/lib/csv";
import { all } from "@/lib/db";
import { applicationWhere } from "@/lib/queries";

export async function GET(request: Request) {
  if ((await getUser())?.role !== "admin") return new Response("Not allowed.", { status: 403 });
  const query = new URL(request.url).searchParams;
  const { where, params } = applicationWhere({
    q: query.get("q") ?? "",
    status: query.get("status") ?? "",
    program: query.get("program") ?? "",
  });
  const rows = await all<Application>(`SELECT * FROM applications ${where} ORDER BY created_at DESC`, ...params);
  const columns = ["lrn", "last_name", "first_name", "middle_name", "email", "phone", "gender", "civil_status", "barangay", "municipality", "province", "program", "gwa", "status", "semester", "created_at"] as const;
  const csv = toCsv([
    [...columns],
    ...rows.map((row) =>
      columns.map((column) =>
        column === "status" ? STATUSES[row.status] : column === "semester" ? SEMESTERS[row.semester] : row[column],
      ),
    ),
  ]);
  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="isko-applications.csv"',
    },
  });
}
