export type FormState = { error?: string; ok?: string };

export const text = (data: FormData, key: string, max = 200) => String(data.get(key) ?? "").trim().slice(0, max);

/** Only allow same-site relative paths as a post-login destination. */
export const safeNext = (value: string) => (/^\/(?![/\\])[\w\-/]*$/.test(value) ? value : "");
