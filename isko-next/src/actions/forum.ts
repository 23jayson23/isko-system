"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireUser } from "@/lib/auth";
import { batch, get, logActivity, run } from "@/lib/db";
import { text, type FormState } from "@/lib/form";

export async function createPost(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser("/forum");
  const title = text(data, "title", 120);
  const body = text(data, "body", 2000);
  if (title.length < 4 || body.length < 4) return { error: "Add a title and a message of at least 4 characters." };
  const result = await run("INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)", user.id, title, body);
  redirect(`/forum/${result.lastInsertRowid}`);
}

export async function addComment(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser("/forum");
  const postId = Number(data.get("post_id"));
  const body = text(data, "body", 1000);
  if (!body) return { error: "Write a reply first." };
  if (!(await get("SELECT 1 AS x FROM posts WHERE id = ?", postId))) return { error: "That post was removed." };
  await run("INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)", postId, user.id, body);
  refresh();
  return { ok: "Reply posted." };
}

export async function deletePost(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const post = await get<{ id: number; title: string }>("SELECT id, title FROM posts WHERE id = ?", Number(data.get("id")));
  if (post) {
    await batch([
      { sql: "DELETE FROM comments WHERE post_id = ?", args: [post.id] },
      { sql: "DELETE FROM posts WHERE id = ?", args: [post.id] },
    ]);
    await logActivity(admin.username, "Removed forum post", post.title);
  }
  redirect("/forum");
}

export async function deleteComment(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  await run("DELETE FROM comments WHERE id = ?", Number(data.get("id")));
  await logActivity(admin.username, "Removed forum reply");
  refresh();
  return {};
}
