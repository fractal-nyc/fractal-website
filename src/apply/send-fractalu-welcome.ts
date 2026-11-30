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
