export const CONTRIBUTOR_BODY_MAX = 16_000;
export const CONTRIBUTOR_NAME_MAX = 120;
export const CONTRIBUTOR_CONTRIBUTION_MAX = 2_000;
export const CONTRIBUTOR_LINKS_MAX = 500;
export const CONTRIBUTOR_CONTACT_MAX = 200;
export const CONTRIBUTOR_NOTES_MAX = 2_000;

export interface ValidContributorInput {
  name: string;
  contribution: string;
  links: string;
  contact: string;
  notes: string;
  honeypot: boolean;
}

export type ContributorInputResult =
  | { ok: true; value: ValidContributorInput }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateContributorInput(value: unknown): ContributorInputResult {
  if (!isRecord(value)) return { ok: false, error: "That submission could not be read." };

  const honeypot = !(value.company == null || value.company === "");
  const name = text(value.name);
  const contribution = text(value.contribution);
  const links = text(value.links);
  const contact = text(value.contact);
  const notes = text(value.notes);
  const parsed: ValidContributorInput = { name, contribution, links, contact, notes, honeypot };

  if (honeypot) return { ok: true, value: parsed };
  if (!name) return { ok: false, error: "Enter the name you want listed." };
  if (name.length > CONTRIBUTOR_NAME_MAX) return { ok: false, error: "That name is too long." };
  if (!contribution) return { ok: false, error: "Tell us how you contributed." };
  if (contribution.length > CONTRIBUTOR_CONTRIBUTION_MAX) {
    return { ok: false, error: "That contribution is too long." };
  }
  if (links.length > CONTRIBUTOR_LINKS_MAX) return { ok: false, error: "That link is too long." };
  if (contact.length > CONTRIBUTOR_CONTACT_MAX) return { ok: false, error: "That contact is too long." };
  if (notes.length > CONTRIBUTOR_NOTES_MAX) return { ok: false, error: "Those notes are too long." };
  return { ok: true, value: parsed };
}
