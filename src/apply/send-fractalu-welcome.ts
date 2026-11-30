import { Resend } from "resend";
import {
  buildFractaluWelcomeEmail,
  DEFAULT_FRACTALU_FROM_EMAIL,
  replyToForFrom,
} from "../content/fractalu-welcome-email";

export interface WelcomeSend {
  to: string;
  name: string;
  classTitle: string;
}

export interface WelcomeSender {
  emails: {
    send: (payload: {
      from: string;
      to: string[];
      replyTo: string;
      subject: string;
      html: string;
      text: string;
    }) => Promise<{ data: { id: string } | null; error: { message: string } | null }>;
  };
}

export function fractaluFromAddress(env: Record<string, string | undefined>): string {
  const configured = env.FRACTALU_FROM_EMAIL?.trim();
  return configured || DEFAULT_FRACTALU_FROM_EMAIL;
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
  const from = fractaluFromAddress(env);
  const email = buildFractaluWelcomeEmail({ name: message.name, classTitle: message.classTitle });
  const resend = client ?? new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [message.to],
    replyTo: replyToForFrom(from),
    subject: email.subject,
    html: email.html,
    text: email.text,
  });
  if (error) throw new Error(error.message);
}
