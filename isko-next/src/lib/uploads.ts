import "server-only";
import { randomUUID } from "node:crypto";
import { MAX_FILE_BYTES, MAX_FILE_LABEL } from "./constants";
import { get, run } from "./db";

// The type is read from the file's first bytes, never from the browser's claim.
const SIGNATURES = [
  { mime: "image/png", ext: "png", bytes: [0x89, 0x50, 0x4e, 0x47] },
  { mime: "image/jpeg", ext: "jpg", bytes: [0xff, 0xd8, 0xff] },
  { mime: "application/pdf", ext: "pdf", bytes: [0x25, 0x50, 0x44, 0x46] },
];

export async function saveUpload(file: File) {
  if (file.size > MAX_FILE_BYTES) throw new Error(`${file.name} is larger than ${MAX_FILE_LABEL}.`);
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = SIGNATURES.find((s) => s.bytes.every((byte, i) => buffer[i] === byte));
  if (!type) throw new Error(`${file.name} must be a PNG, JPG or PDF file.`);
  const storedName = `${randomUUID()}.${type.ext}`;
  await run("INSERT INTO files (stored_name, data) VALUES (?, ?)", storedName, buffer);
  return { storedName, mime: type.mime };
}

export const readUpload = async (storedName: string) =>
  (await get<{ data: ArrayBuffer }>("SELECT data FROM files WHERE stored_name = ?", storedName))?.data;

export const removeUpload = (storedName: string) => run("DELETE FROM files WHERE stored_name = ?", storedName);
