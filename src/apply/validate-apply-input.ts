const EMAIL_ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COURSE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const APPLY_NAME_MAX = 80;
export const APPLY_EMAIL_MAX = 254;
export const APPLY_SLUG_MAX = 80;
export const APPLY_BODY_MAX = 8_000;

export interface ValidApplyInput {
  name: string;
  email: string;
  slug: string;
  honeypot: boolean;
}

export type ApplyInputResult =
  | { ok: true; value: ValidApplyInput }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateApplyInput(value: unknown): ApplyInputResult {
  if (!isRecord(value)) return { ok: false, error: "Enter your name and email." };

  const name = typeof value.name === "string" ? value.name.trim() : "";
  const email = typeof value.email === "string" ? value.email.trim().toLowerCase() : "";
  const slug = typeof value.slug === "string" ? value.slug.trim() : "";

  if (!name || name.length > APPLY_NAME_MAX || /[\r\n]/.test(name)) {
    return { ok: false, error: "Enter your name." };
  }
  if (!email || email.length > APPLY_EMAIL_MAX || !EMAIL_ADDRESS.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (!slug || slug.length > APPLY_SLUG_MAX || !COURSE_SLUG.test(slug)) {
    return { ok: false, error: "That class link is not valid." };
  }

  const company = value.company;
  const honeypot = !(company == null || company === "");
  return { ok: true, value: { name, email, slug, honeypot } };
}
