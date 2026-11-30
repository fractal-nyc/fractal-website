/**
 * WELCOME EMAIL — edit this file.
 * ---------------------------------------------------------------
 * Placeholder copy. Replace the subject and both bodies when the
 * real note is ready. Keep the plain-text version next to the HTML.
 *
 * Filled in at send time:
 *   firstName    — first word of the name the student typed
 *   classTitle   — course title from the catalog
 *   substackUrl  — FRACTALU_SUBSTACK_URL below
 *
 * This send does not add the student to a mailing list.
 * ---------------------------------------------------------------
 */

/** Placeholder Fractal Substack URL. Swap this when the real one is confirmed. */
export const FRACTALU_SUBSTACK_URL = "https://fractaluniversity.substack.com";

/** Default From. Override the whole value with FRACTALU_FROM_EMAIL. */
export const DEFAULT_FRACTALU_FROM_EMAIL = "Priya Rose <priya@fractalnyc.com>";

/** Used when a custom From value has no parseable address. */
export const DEFAULT_FRACTALU_REPLY_TO = "priya@fractalnyc.com";

const EMAIL_ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Reply-to follows the address inside From, so one env var controls both. */
export function replyToForFrom(from: string): string {
  const wrapped = from.match(/<([^<>]+)>/);
  const candidate = (wrapped?.[1] ?? from).trim();
  return EMAIL_ADDRESS.test(candidate) ? candidate : DEFAULT_FRACTALU_REPLY_TO;
}

export function welcomeFirstName(name: string): string {
  const first = name.trim().split(/\s+/)[0];
  return first || "there";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export interface FractalUWelcomeEmail {
  subject: string;
  html: string;
  text: string;
}

export function buildFractaluWelcomeEmail(input: {
  name: string;
  classTitle: string;
}): FractalUWelcomeEmail {
  const firstName = welcomeFirstName(input.name);
  const classTitle = input.classTitle.replace(/[\r\n]+/g, " ").trim();
  const substackUrl = FRACTALU_SUBSTACK_URL;
  const subject = `Welcome — you're applying to ${classTitle}`;
  const text = [
    `Hi ${firstName},`,
    "",
    `You're applying to ${classTitle} at Fractal U. This placeholder note is from Priya — the real welcome will replace it.`,
    "",
    `You can follow Fractal U on Substack: ${substackUrl}`,
    "",
    "Priya",
    "Fractal U",
  ].join("\n");
  const safeName = escapeHtml(firstName);
  const safeTitle = escapeHtml(classTitle);
  const safeUrl = escapeHtml(substackUrl);
  // Literal colors: mail clients do not load the site stylesheet.
  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#ffffff;color:#1a1a1a;font-family:Georgia, 'Times New Roman', serif;font-size:16px;line-height:1.5;">
  <p>Hi ${safeName},</p>
  <p>You're applying to ${safeTitle} at Fractal U. This placeholder note is from Priya — the real welcome will replace it.</p>
  <p>You can follow Fractal U on Substack:<br><a href="${safeUrl}">${safeUrl}</a></p>
  <p>Priya<br>Fractal U</p>
</body>
</html>`;
  return { subject, html, text };
}
