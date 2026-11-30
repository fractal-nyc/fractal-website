import { Resend } from "resend";

/** Default From. Override the whole value with FRACTALU_FROM_EMAIL. */
export const DEFAULT_FRACTALU_FROM_EMAIL = "Priya Rose <priya@fractalnyc.com>";

/**
 * Published Resend template alias. Subject, From, and reply-to are set on the
 * template. Edit the note at
 * https://resend.com/templates/8bf66c60-da7e-4e12-b491-362446827976
 * and re-publish after edits, or sends keep the previous published version.
 */
export const DEFAULT_FRACTALU_WELCOME_TEMPLATE_ID = "fractalu-welcome";

export interface WelcomeSend {
  to: string;
}

export type WelcomeContactState = "new" | "existing" | "unknown";

export interface WelcomeContacts {
  get: (options: { email: string }) => Promise<{
    data: { id: string } | null;
    error: { message: string; name: string; statusCode: number | null } | null;
  }>;
  create: (payload: {
    email: string;
    unsubscribed: true;
    segments?: { id: string }[];
  }) => Promise<{
    data: { id: string } | null;
    error: { message: string; name: string; statusCode: number | null } | null;
  }>;
}

export function isExistingContactError(error: { message: string; name: string; statusCode: number | null }): boolean {
  if (error.statusCode === 409) return true;
  return /already exists|duplicate/i.test(error.message);
}

/** `existing` skips the welcome note. `unknown` still sends so a lookup failure cannot drop a first email. */
export async function lookupWelcomeContact(
  email: string,
  env: Record<string, string | undefined>,
  client?: WelcomeContacts,
): Promise<WelcomeContactState> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) return "unknown";
  const contacts = client ?? new Resend(apiKey).contacts;
  const { data, error } = await contacts.get({ email });
  if (data) return "existing";
  if (error && (error.name === "not_found" || error.statusCode === 404)) return "new";
  console.error("[fractalu-apply] contact lookup failed", error);
  return "unknown";
}

export interface WelcomeSender {
  emails: {
    send: (payload: {
      from: string;
      to: string[];
      template: { id: string };
    }) => Promise<{ data: { id: string } | null; error: { message: string } | null }>;
  };
}

export function fractaluFromAddress(env: Record<string, string | undefined>): string {
  const configured = env.FRACTALU_FROM_EMAIL?.trim();
  return configured || DEFAULT_FRACTALU_FROM_EMAIL;
}

export function fractaluWelcomeTemplateId(env: Record<string, string | undefined>): string {
  return env.FRACTALU_WELCOME_TEMPLATE_ID ?? DEFAULT_FRACTALU_WELCOME_TEMPLATE_ID;
}

/**
 * Record that this address has been welcomed. `unsubscribed: true` and no
 * topics keep the contact off broadcasts. A segment is attached only when
 * FRACTALU_RESEND_AUDIENCE_ID is set; the Contacts API does not require one.
 */
export async function rememberWelcomedContact(
  email: string,
  env: Record<string, string | undefined>,
  client?: WelcomeContacts,
): Promise<void> {
  const contacts = client ?? new Resend(env.RESEND_API_KEY ?? "").contacts;
  const segmentId = env.FRACTALU_RESEND_AUDIENCE_ID?.trim();
  const { error } = await contacts.create({
    email,
    unsubscribed: true,
    ...(segmentId ? { segments: [{ id: segmentId }] } : {}),
  });
  if (error && !isExistingContactError(error)) throw new Error(error.message);
}

export async function sendFractaluWelcome(
  message: WelcomeSend,
  env: Record<string, string | undefined>,
  client?: WelcomeSender,
): Promise<void> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("[fractalu-apply] RESEND_API_KEY is not set; welcome email was not sent");
    return;
  }
  const resend = client ?? new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: fractaluFromAddress(env),
    to: [message.to],
    template: { id: fractaluWelcomeTemplateId(env) },
  });
  if (error) throw new Error(error.message);
}
