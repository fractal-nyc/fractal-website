import { CONTRIBUTOR_BODY_MAX, validateContributorInput } from "./validate-contributor-submit.js";
import {
  storeContributorSubmission,
  type ContributorSubmissionRecord,
} from "./store-contributor-submission.js";

export const CONTRIBUTOR_SUBMIT_TIMEOUT_MS = 5_000;

const DISCORD_FIELD_MAX = 1_024;
const DELIVERY_ERROR = "We couldn't send that. Try again in a moment.";

export interface ContributorSubmitDeps {
  env?: Record<string, string | undefined>;
  now?: () => Date;
  postDiscord?: (url: string, body: unknown, timeoutMs: number) => Promise<Response>;
  storeSubmission?: (record: ContributorSubmissionRecord) => Promise<void>;
}

function json(body: unknown, status: number, extraHeaders?: HeadersInit): Response {
  return Response.json(body, { status, headers: extraHeaders });
}

function clip(value: string): string {
  if (value.length <= DISCORD_FIELD_MAX) return value;
  return `${value.slice(0, DISCORD_FIELD_MAX - 1)}…`;
}

export function contributorDiscordMessage(record: ContributorSubmissionRecord): {
  content: string;
  allowed_mentions: { parse: [] };
  embeds: Array<{
    title: string;
    timestamp: string;
    fields: Array<{ name: string; value: string }>;
  }>;
} {
  return {
    content: "New contributor submission",
    allowed_mentions: { parse: [] },
    embeds: [
      {
        title: "New contributor submission",
        timestamp: record.timestamp,
        fields: [
          { name: "Name", value: clip(record.name) },
          { name: "Contribution", value: clip(record.contribution) },
          { name: "Links", value: clip(record.links || "—") },
          { name: "Contact", value: clip(record.contact || "—") },
          { name: "Notes", value: clip(record.notes || "—") },
        ],
      },
    ],
  };
}

async function postDiscordWebhook(url: string, body: unknown, timeoutMs: number): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
}

/** Finish the backup, but never let a failed or stuck Blob write decide the response. */
async function bestEffort(task: Promise<void>, label: string): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      task,
      new Promise<void>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timed out")), CONTRIBUTOR_SUBMIT_TIMEOUT_MS);
      }),
    ]);
  } catch (error) {
    console.error(`[contributor-submit] ${label} failed`, error);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function handleContributorSubmit(
  request: Request,
  deps: ContributorSubmitDeps = {},
): Promise<Response> {
  if (request.method !== "POST") {
    return json({ ok: false, error: "Method not allowed." }, 405, { Allow: "POST" });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declaredLength) && declaredLength > CONTRIBUTOR_BODY_MAX) {
    return json({ ok: false, error: "That submission is too long." }, 400);
  }

  let payload: unknown;
  try {
    const text = await request.text();
    if (text.length > CONTRIBUTOR_BODY_MAX) {
      return json({ ok: false, error: "That submission is too long." }, 400);
    }
    payload = JSON.parse(text);
  } catch {
    return json({ ok: false, error: "That submission could not be read." }, 400);
  }

  const parsed = validateContributorInput(payload);
  if (!parsed.ok) return json({ ok: false, error: parsed.error }, 400);
  if (parsed.value.honeypot) return json({ ok: true }, 200);

  const env = deps.env ?? process.env;
  const record: ContributorSubmissionRecord = {
    timestamp: (deps.now?.() ?? new Date()).toISOString(),
    name: parsed.value.name,
    contribution: parsed.value.contribution,
    links: parsed.value.links,
    contact: parsed.value.contact,
    notes: parsed.value.notes,
  };
  const storeSubmission = deps.storeSubmission
    ?? ((entry: ContributorSubmissionRecord) => storeContributorSubmission(entry, {
      token: env.BLOB_READ_WRITE_TOKEN,
    }));
  const postDiscord = deps.postDiscord ?? postDiscordWebhook;
  const webhook = env.DISCORD_CONTRIBUTORS_WEBHOOK_URL?.trim();

  const backup = bestEffort(storeSubmission(record), "blob backup");
  let delivered = false;
  try {
    if (!webhook) throw new Error("DISCORD_CONTRIBUTORS_WEBHOOK_URL is not set");
    const response = await postDiscord(webhook, contributorDiscordMessage(record), CONTRIBUTOR_SUBMIT_TIMEOUT_MS);
    delivered = response.ok;
    if (!delivered) console.error("[contributor-submit] discord rejected the submission", response.status);
  } catch (error) {
    console.error("[contributor-submit] discord delivery failed", error);
  }
  await backup;
  if (!delivered) return json({ ok: false, error: DELIVERY_ERROR }, 502);
  return json({ ok: true }, 200);
}
