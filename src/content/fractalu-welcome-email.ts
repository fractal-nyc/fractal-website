/**
 * WELCOME EMAIL — edit this file.
 * ---------------------------------------------------------------
 * Subject and both bodies are the note students receive after they
 * apply. Keep the plain-text version next to the HTML.
 *
 * FRACTAL_AI_ACCELERATOR_URL is the Dub short link in the welcome note.
 * This send does not add the student to a mailing list.
 * ---------------------------------------------------------------
 */

export const FRACTALU_WELCOME_SUBJECT = "So, what is Fractal?";

/** One-line swap for the Fractal AI Accelerator link in the welcome note. */
export const FRACTAL_AI_ACCELERATOR_URL = "https://go.fractalaccelerator.com/fractalu-welcome-email";

const FRACTALU_URL = "https://fractalnyc.com/education";
const FRACTAL_URL = "https://fractalnyc.com";
const MAXIMUM_NEW_YORK_URL = "https://www.maximumnewyork.com/";
const MERLINS_PLACE_URL = "https://supernuclear.substack.com/p/case-study-merlins-place";
const EVENTS_URL = "https://fractalnyc.com/events";
const DISCORD_URL = "https://discord.gg/GWFhSatyPX";
const CUTIES_URL = "https://cuties.app/community/fractal/directory";
const SUBSTACK_URL = "https://fractaluniversity.substack.com/";
const X_URL = "https://x.com/fractal_nyc";
/**
 * Email-safe PNGs on a public CDN. fractalnyc.com does not serve these
 * yet, so the note can render before this change is deployed.
 */
const SUBSTACK_ICON_URL = "https://img.icons8.com/ios-filled/48/222222/substack.png";
const X_ICON_URL = "https://img.icons8.com/ios-glyphs/48/222222/twitterx.png";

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

export interface FractalUWelcomeEmail {
  subject: string;
  html: string;
  text: string;
}

function link(href: string, label: string): string {
  return `<a href="${href}" style="color:#1155cc;text-decoration:underline;">${label}</a>`;
}

export function buildFractaluWelcomeEmail(): FractalUWelcomeEmail {
  const text = [
    `Thanks for applying to FractalU (${FRACTALU_URL}). Instructor(s) will contact you separately about classes you applied to. In the meantime, we'd love to properly introduce ourselves.`,
    "",
    `So, what is Fractal (${FRACTAL_URL})?`,
    "",
    "Fractal is a community of friendly, ambitious nerds in NYC. It began a few years ago, when my husband and I set out to bring 1,000 of us within a five-minute walk of one another. By the time 20 friends had moved nearby, our neighborhood was full of dinners, dance parties, salons, and spontaneous run-ins. It felt like being on a campus.",
    "",
    `The density unleashed immense creative energy. Today, the broader ecosystem includes FractalU (${FRACTALU_URL}), Fractal Campus, Fractal AI Accelerator (${FRACTAL_AI_ACCELERATOR_URL}), Maximum New York (${MAXIMUM_NEW_YORK_URL}), Merlin's Place (${MERLINS_PLACE_URL}) and hundreds of events (${EVENTS_URL}).`,
    "",
    "See you soon,",
    "Priya + the FractalU crew",
    "",
    `P.S. We'd love to get to know you. Say hi on Discord (${DISCORD_URL}), or meet people via our opt-in directory on Cuties (${CUTIES_URL}).`,
    "",
    `Substack: ${SUBSTACK_URL}`,
    `X: ${X_URL}`,
  ].join("\n");

  // Literal colors: mail clients do not load the site stylesheet.
  // Kept plain so it reads as a note from Priya, not a campaign.
  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background:#ffffff;color:#222222;font-family:Helvetica, Arial, sans-serif;font-size:16px;line-height:1.5;">
  <p style="margin:0 0 16px;">Thanks for applying to ${link(FRACTALU_URL, "FractalU")}. Instructor(s) will contact you separately about classes you applied to. In the meantime, we'd love to properly introduce ourselves.</p>
  <p style="margin:0 0 16px;">So, what is ${link(FRACTAL_URL, "Fractal")}?</p>
  <p style="margin:0 0 16px;">Fractal is a community of friendly, ambitious nerds in NYC. It began a few years ago, when my husband and I set out to bring 1,000 of us within a five-minute walk of one another. By the time 20 friends had moved nearby, our neighborhood was full of dinners, dance parties, salons, and spontaneous run-ins. It felt like being on a campus.</p>
  <p style="margin:0 0 16px;">The density unleashed immense creative energy. Today, the broader ecosystem includes ${link(FRACTALU_URL, "FractalU")}, Fractal Campus, ${link(FRACTAL_AI_ACCELERATOR_URL, "Fractal AI Accelerator")}, ${link(MAXIMUM_NEW_YORK_URL, "Maximum New York")}, ${link(MERLINS_PLACE_URL, "Merlin's Place")} and ${link(EVENTS_URL, "hundreds of events")}.</p>
  <p style="margin:0 0 16px;">See you soon,<br>Priya + the FractalU crew</p>
  <p style="margin:0 0 16px;">P.S. We'd love to get to know you. Say hi on ${link(DISCORD_URL, "Discord")}, or meet people via our opt-in directory on ${link(CUTIES_URL, "Cuties")}.</p>
  <p style="margin:0;">
    <a href="${SUBSTACK_URL}" style="text-decoration:none;margin-right:12px;"><img src="${SUBSTACK_ICON_URL}" alt="Substack" width="20" height="20" style="border:0;display:inline-block;vertical-align:middle;" /></a>
    <a href="${X_URL}" style="text-decoration:none;"><img src="${X_ICON_URL}" alt="X" width="20" height="20" style="border:0;display:inline-block;vertical-align:middle;" /></a>
  </p>
</body>
</html>`;

  return { subject: FRACTALU_WELCOME_SUBJECT, html, text };
}
