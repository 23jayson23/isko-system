import "server-only";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient, type Client, type InStatement, type InValue } from "@libsql/client";

const globalForDb = globalThis as unknown as { db?: Promise<Client> };

async function connect() {
  let url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    // Vercel cannot keep files, so a hosted database is required there.
    if (process.env.VERCEL) throw new Error("Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in the Vercel project settings.");
    const dir = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR ?? ".data");
    mkdirSync(dir, { recursive: true });
    url = `file:${path.join(dir, "isko.db")}`;
  }
  const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  await client.executeMultiple(readFileSync(path.join(process.cwd(), "src/lib/schema.sql"), "utf8"));
  return client;
}

function db() {
  // A failed connection is forgotten, so the next request tries again.
  globalForDb.db ??= connect().catch((error) => {
    globalForDb.db = undefined;
    throw error;
  });
  return globalForDb.db;
}

export async function all<T>(sql: string, ...args: InValue[]): Promise<T[]> {
  const { columns, rows } = await (await db()).execute({ sql, args });
  // Plain objects, because the driver's row objects cannot be passed to Client Components.
  return rows.map((row) => Object.fromEntries(columns.map((column) => [column, row[column]])) as T);
}
export async function get<T>(sql: string, ...args: InValue[]): Promise<T | undefined> {
  return (await all<T>(sql, ...args))[0];
}
export async function run(sql: string, ...args: InValue[]) {
  return (await db()).execute({ sql, args });
}
/** Runs several writes in one transaction. */
export async function batch(statements: InStatement[]) {
  return (await db()).batch(statements, "write");
}
export async function logActivity(actor: string, action: string, detail = "") {
  await run("INSERT INTO activity (actor, action, detail) VALUES (?, ?, ?)", actor, action, detail);
}
