// Creates the admin account. Add --demo for sample applicants and posts.
import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { hashPassword } from "../src/lib/password.ts";

// Seeds the Turso database when TURSO_DATABASE_URL is set, otherwise the local one.
let url = process.env.TURSO_DATABASE_URL;
if (!url) {
  const dir = path.resolve(process.env.DATA_DIR ?? ".data");
  mkdirSync(dir, { recursive: true });
  url = `file:${path.join(dir, "isko.db")}`;
}
console.log(`Seeding ${url}`);
const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
await db.executeMultiple(readFileSync(new URL("../src/lib/schema.sql", import.meta.url), "utf8"));

const run = (sql, ...args) => db.execute({ sql, args });
const exists = async (username) => (await run("SELECT id FROM users WHERE username = ?", username)).rows.length > 0;

async function account(username, role, password) {
  if (await exists(username)) {
    console.log(`"${username}" already exists, left unchanged.`);
    return null;
  }
  const secret = password ?? randomBytes(9).toString("base64url");
  const id = (await run("INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)", username, hashPassword(secret), role)).lastInsertRowid;
  console.log(`Created ${role} "${username}" with password: ${secret}`);
  return id;
}

await account("admin", "admin", process.env.ADMIN_PASSWORD);

if (process.argv.includes("--demo")) {
  const student = await account("student", "student", process.env.STUDENT_PASSWORD);
  if (student) {
    const people = [
      ["Sample", "Student", "UAQTE", "approved", student],
      ["Demo", "Applicant One", "TWSP", "submitted", null],
      ["Demo", "Applicant Two", "TWSP", "accounting", null],
      ["Demo", "Applicant Three", "PESFA", "paid", null],
      ["Demo", "Applicant Four", "TTPB", "submitted", null],
      ["Demo", "Applicant Five", "STEP", "rejected", null],
      ["Demo", "Applicant Six", "TOP", "approved", null],
    ];
    for (const [i, [first, last, program, status, userId]] of people.entries()) {
      await run(
        `INSERT OR IGNORE INTO applications (user_id, lrn, first_name, last_name, province, municipality, barangay, email, phone, gender, civil_status, program, status, created_at)
         VALUES (?, ?, ?, ?, 'Bulacan', 'Guiguinto', 'Poblacion', ?, '0900-000-0000', 'Female', 'Single', ?, ?, datetime('now', ?))`,
        userId, `90000000000${i}`, first, last, `demo${i}@example.com`, program, status, `-${i} months`,
      );
    }
    await run("INSERT INTO announcements (title, body) VALUES (?, ?)", "Scholarship applications are open",
      "Create an account, fill in the application form and upload your requirements from your dashboard.");
    await run("INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)", student, "Which documents should I prepare?",
      "Sharing what I got ready first: barangay indigency, a valid ID and my certificate of registration.");
  }
}
db.close();
