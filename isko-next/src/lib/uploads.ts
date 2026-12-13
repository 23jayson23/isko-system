import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "./db";

export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

// The type is read from the file's first bytes, never from the browser's claim.
const SIGNATURES = [
  { mime: "image/png", ext: "png", bytes: [0x89, 0x50, 0x4e, 0x47] },
  { mime: "image/jpeg", ext: "jpg", bytes: [0xff, 0xd8, 0xff] },
  { mime: "application/pdf", ext: "pdf", bytes: [0x25, 0x50, 0x44, 0x46] },
];

export async function saveUpload(file: File) {
  if (file.size > MAX_FILE_BYTES) throw new Error(`${file.name} is larger than 5 MB.`);
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = SIGNATURES.find((s) => s.bytes.every((byte, i) => buffer[i] === byte));
  if (!type) throw new Error(`${file.name} must be a PNG, JPG or PDF file.`);
  const storedName = `${randomUUID()}.${type.ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, storedName), buffer);
  return { storedName, mime: type.mime };
}

export const removeUpload = (storedName: string) => rm(path.join(UPLOAD_DIR, path.basename(storedName)), { force: true });
