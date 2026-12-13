import "server-only";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

export const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR ?? ".data");

const globalForDb = globalThis as unknown as { db?: DatabaseSync };

function db() {
  if (!globalForDb.db) {
    mkdirSync(DATA_DIR, { recursive: true });
    const conn = new DatabaseSync(path.join(DATA_DIR, "isko.db"));
    conn.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    conn.exec(readFileSync(path.join(process.cwd(), "src/lib/schema.sql"), "utf8"));
    globalForDb.db = conn;
  }
  return globalForDb.db;
}

export function all<T>(sql: string, ...params: SQLInputValue[]): T[] {
  // node:sqlite returns null-prototype objects, which cannot be passed to Client Components.
  return db().prepare(sql).all(...params).map((row) => ({ ...row }) as T);
}
export function get<T>(sql: string, ...params: SQLInputValue[]): T | undefined {
  return all<T>(sql, ...params)[0];
}
export function run(sql: string, ...params: SQLInputValue[]) {
  return db().prepare(sql).run(...params);
}
export function logActivity(actor: string, action: string, detail = "") {
  run("INSERT INTO activity (actor, action, detail) VALUES (?, ?, ?)", actor, action, detail);
}
