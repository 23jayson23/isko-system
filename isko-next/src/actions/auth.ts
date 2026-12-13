"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { get, logActivity, run } from "@/lib/db";
import { safeNext, text, type FormState } from "@/lib/form";
import { hashPassword, verifyPassword } from "@/lib/password";

const failures = new Map<string, { count: number; until: number }>();

export async function login(_: FormState, data: FormData): Promise<FormState> {
  const username = text(data, "username", 40).toLowerCase();
  const password = String(data.get("password") ?? "").slice(0, 200);
  const record = failures.get(username);
  if (record && record.count >= 5 && record.until > Date.now()) {
    return { error: "Too many attempts. Wait a few minutes and try again." };
  }
  const user = get<{ id: number; role: string; password_hash: string }>(
    "SELECT id, role, password_hash FROM users WHERE username = ?",
    username,
  );
  if (!user || !verifyPassword(password, user.password_hash)) {
    const count = record && record.until > Date.now() ? record.count + 1 : 1;
    failures.set(username, { count, until: Date.now() + 5 * 60_000 });
    return { error: "Wrong username or password." };
  }
  failures.delete(username);
  await createSession(user.id);
  redirect(safeNext(text(data, "next")) || (user.role === "admin" ? "/admin" : "/dashboard"));
}

export async function register(_: FormState, data: FormData): Promise<FormState> {
  const username = text(data, "username", 40).toLowerCase();
  const password = String(data.get("password") ?? "").slice(0, 200);
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
    return { error: "Use 3 to 30 letters, numbers, dots, dashes or underscores for your username." };
  }
  if (password.length < 8) return { error: "Use at least 8 characters for your password." };
  if (password !== data.get("confirm")) return { error: "The two passwords do not match." };
  if (get("SELECT 1 AS x FROM users WHERE username = ?", username)) return { error: "That username is taken." };

  const result = run("INSERT INTO users (username, password_hash) VALUES (?, ?)", username, hashPassword(password));
  logActivity(username, "Registered an account");
  await createSession(Number(result.lastInsertRowid));
  redirect(safeNext(text(data, "next")) || "/apply");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function changePassword(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(data.get("current") ?? "").slice(0, 200);
  const password = String(data.get("password") ?? "").slice(0, 200);
  const row = get<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", user.id)!;
  if (!verifyPassword(current, row.password_hash)) return { error: "Your current password is wrong." };
  if (password.length < 8) return { error: "Use at least 8 characters for the new password." };
  if (password !== data.get("confirm")) return { error: "The two new passwords do not match." };
  run("UPDATE users SET password_hash = ? WHERE id = ?", hashPassword(password), user.id);
  run("DELETE FROM sessions WHERE user_id = ?", user.id);
  await createSession(user.id);
  return { ok: "Password changed. Other devices were signed out." };
}
