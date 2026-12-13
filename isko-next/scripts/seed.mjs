// Creates the admin account. Add --demo for sample applicants and posts.
import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "../src/lib/password.ts";

const dir = path.resolve(process.env.DATA_DIR ?? ".data");
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(path.join(dir, "isko.db"));
db.exec("PRAGMA foreign_keys = ON;");
db.exec(readFileSync(new URL("../src/lib/schema.sql", import.meta.url), "utf8"));

const run = (sql, ...params) => db.prepare(sql).run(...params);
const exists = (username) => db.prepare("SELECT id FROM users WHERE username = ?").get(username);

function account(username, role, password) {
  if (exists(username)) {
    console.log(`"${username}" already exists, left unchanged.`);
    return null;
  }
  const secret = password ?? randomBytes(9).toString("base64url");
  const id = run("INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)", username, hashPassword(secret), role).lastInsertRowid;
  console.log(`Created ${role} "${username}" with password: ${secret}`);
  return id;
}

account("admin", "admin", process.env.ADMIN_PASSWORD);

if (process.argv.includes("--demo")) {
  const student = account("student", "student", process.env.STUDENT_PASSWORD);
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
    people.forEach(([first, last, program, status, userId], i) => {
      run(
        `INSERT OR IGNORE INTO applications (user_id, lrn, first_name, last_name, province, municipality, barangay, email, phone, gender, civil_status, program, status, created_at)
         VALUES (?, ?, ?, ?, 'Bulacan', 'Guiguinto', 'Poblacion', ?, '0900-000-0000', 'Female', 'Single', ?, ?, datetime('now', ?))`,
        userId, `90000000000${i}`, first, last, `demo${i}@example.com`, program, status, `-${i} months`,
      );
    });
    run("INSERT INTO announcements (title, body) VALUES (?, ?)", "Scholarship applications are open",
      "Create an account, fill in the application form and upload your requirements from your dashboard.");
    run("INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)", student, "Which documents should I prepare?",
      "Sharing what I got ready first: barangay indigency, a valid ID and my certificate of registration.");
  }
}
db.close();
