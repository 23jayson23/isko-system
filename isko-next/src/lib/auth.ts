import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { get, run } from "./db";

const COOKIE = "isko_session";
const MAX_AGE = 60 * 60 * 24 * 7;

export type User = { id: number; username: string; role: "student" | "admin" };

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return (
    (await get<User>(
      `SELECT u.id, u.username, u.role FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
      digest(token),
      Date.now(),
    )) ?? null
  );
});

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  await run("DELETE FROM sessions WHERE expires_at <= ?", Date.now());
  await run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)", digest(token), userId, Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Set COOKIE_SECURE=false to test a production build over plain http on a LAN address.
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await run("DELETE FROM sessions WHERE token_hash = ?", digest(token));
  jar.delete(COOKIE);
}

export async function requireUser(next?: string) {
  const user = await getUser();
  if (!user) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  return user;
}

export async function requireStudent(next?: string) {
  const user = await requireUser(next);
  if (user.role === "admin") redirect("/admin");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}
