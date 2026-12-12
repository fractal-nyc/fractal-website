import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import contributorSubmitFunction from "../../api/contributor-submit";
import {
  CONTRIBUTOR_SUBMIT_TIMEOUT_MS,
  handleContributorSubmit,
} from "@/people/handle-contributor-submit";
import { storeContributorSubmission } from "@/people/store-contributor-submission";
import { CONTRIBUTOR_BODY_MAX } from "@/people/validate-contributor-submit";

const WEBHOOK = "https://discord.example/api/webhooks/contributors";
const NOW = "2026-12-12T04:46:00.000Z";

function post(body: unknown, init: RequestInit = {}) {
  return new Request("https://fractalnyc.com/api/contributor-submit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
    ...init,
  });
}

function harness() {
  const postDiscord = vi.fn(async (_url: string, _body: unknown, _timeoutMs: number) => new Response(null, { status: 204 }));
  const storeSubmission = vi.fn(async () => undefined);
  const deps = {
    env: { DISCORD_CONTRIBUTORS_WEBHOOK_URL: WEBHOOK },
    now: () => new Date(NOW),
    postDiscord,
    storeSubmission,
  };
  return { deps, postDiscord, storeSubmission };
}

const submission = {
  name: "Ada Lovelace",
  contribution: "Taught a FractalU class on analytical engines.",
  links: "https://ada.example",
  contact: "ada@example.com",
  notes: "Happy to share a syllabus.",
};

describe("contributor submit function", () => {
  it("exposes a Vercel fetch handler and keeps /api out of the SPA rewrite", async () => {
    expect(typeof contributorSubmitFunction.fetch).toBe("function");
    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), "vercel.json"), "utf8")) as {
      rewrites: Array<{ source: string; destination: string }>;
    };
    const spa = vercel.rewrites.find((rewrite) => rewrite.destination === "/index.html");
    expect(spa?.source).toContain("api(?:/|$)");
    expect("/api/contributor-submit".match(new RegExp(`^${spa?.source}$`))).toBeNull();

    // Vercel compiles these to Node ESM. Extensionless relative imports throw
    // ERR_MODULE_NOT_FOUND at /api/contributor-submit on nodejs24.x.
    const relativeImports = /from\s+["'](\.[^"']+)["']/g;
    for (const file of [
      "api/contributor-submit.ts",
      "src/people/handle-contributor-submit.ts",
      "src/people/store-contributor-submission.ts",
      "src/people/validate-contributor-submit.ts",
    ]) {
      const source = readFileSync(resolve(process.cwd(), file), "utf8");
      for (const match of source.matchAll(relativeImports)) {
        expect(match[1], file).toMatch(/\.js$/);
      }
    }

    const response = await contributorSubmitFunction.fetch(post({
      company: "spam",
      name: "Bot",
      contribution: "nope",
    }));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it("posts a Discord embed and stores a backup", async () => {
    const { deps, postDiscord, storeSubmission } = harness();
    const response = await handleContributorSubmit(post(submission), deps);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
    expect(storeSubmission).toHaveBeenCalledWith({ timestamp: NOW, ...submission });
    expect(postDiscord).toHaveBeenCalledTimes(1);
    expect(postDiscord).toHaveBeenCalledWith(
      WEBHOOK,
      {
        content: "New contributor submission",
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: "New contributor submission",
            timestamp: NOW,
            fields: [
              { name: "Name", value: submission.name },
              { name: "Contribution", value: submission.contribution },
              { name: "Links", value: submission.links },
              { name: "Contact", value: submission.contact },
              { name: "Notes", value: submission.notes },
            ],
          },
        ],
      },
      CONTRIBUTOR_SUBMIT_TIMEOUT_MS,
    );
    expect(CONTRIBUTOR_SUBMIT_TIMEOUT_MS).toBe(5_000);
  });

  it("uses a dash for optional fields that were left blank", async () => {
    const { deps, postDiscord } = harness();
    const response = await handleContributorSubmit(post({
      name: "Ada Lovelace",
      contribution: "Hosted a series.",
    }), deps);
    expect(response.status).toBe(200);
    const message = postDiscord.mock.calls[0][1] as {
      embeds: Array<{ fields: Array<{ name: string; value: string }> }>;
    };
    expect(message.embeds[0]?.fields).toEqual([
      { name: "Name", value: "Ada Lovelace" },
      { name: "Contribution", value: "Hosted a series." },
      { name: "Links", value: "—" },
      { name: "Contact", value: "—" },
      { name: "Notes", value: "—" },
    ]);
  });

  it("clips Discord fields without shortening the stored backup", async () => {
    const { deps, postDiscord, storeSubmission } = harness();
    const contribution = "a".repeat(1_500);
    const response = await handleContributorSubmit(post({
      name: "Ada Lovelace",
      contribution,
    }), deps);
    expect(response.status).toBe(200);
    expect(storeSubmission).toHaveBeenCalledWith(expect.objectContaining({ contribution }));
    const message = postDiscord.mock.calls[0][1] as {
      embeds: Array<{ fields: Array<{ name: string; value: string }> }>;
    };
    const field = message.embeds[0]?.fields.find((item) => item.name === "Contribution");
    expect(field?.value.length).toBeLessThanOrEqual(1_024);
    expect(field?.value.endsWith("…")).toBe(true);
  });

  it("returns 502 when Discord rejects the submission and still saves a backup", async () => {
    const { deps, postDiscord, storeSubmission } = harness();
    postDiscord.mockResolvedValue(new Response("nope", { status: 500 }));
    const response = await handleContributorSubmit(post(submission), deps);
    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      error: "We couldn't send that. Try again in a moment.",
    });
    expect(storeSubmission).toHaveBeenCalledTimes(1);
  });

  it("returns 502 when the webhook call throws and still saves a backup", async () => {
    const { deps, postDiscord, storeSubmission } = harness();
    postDiscord.mockRejectedValue(new Error("timed out"));
    const response = await handleContributorSubmit(post(submission), deps);
    expect(response.status).toBe(502);
    expect(storeSubmission).toHaveBeenCalledTimes(1);
  });

  it("returns 502 when the webhook is not configured and still saves a backup", async () => {
    const { deps, postDiscord, storeSubmission } = harness();
    const response = await handleContributorSubmit(post(submission), {
      ...deps,
      env: {},
    });
    expect(response.status).toBe(502);
    expect(postDiscord).not.toHaveBeenCalled();
    expect(storeSubmission).toHaveBeenCalledTimes(1);
  });

  it("still confirms delivery when the blob backup fails", async () => {
    const { deps, postDiscord, storeSubmission } = harness();
    storeSubmission.mockRejectedValue(new Error("blob down"));
    const response = await handleContributorSubmit(post(submission), deps);
    expect(response.status).toBe(200);
    expect(postDiscord).toHaveBeenCalledTimes(1);
  });

  it("rejects a missing name or contribution without calling Discord or Blob", async () => {
    const { deps, postDiscord, storeSubmission } = harness();
    const missingName = await handleContributorSubmit(post({ contribution: "Taught a class." }), deps);
    expect(missingName.status).toBe(400);
    await expect(missingName.json()).resolves.toEqual({
      ok: false,
      error: "Enter the name you want listed.",
    });

    const missingContribution = await handleContributorSubmit(post({ name: "Ada" }), deps);
    expect(missingContribution.status).toBe(400);
    await expect(missingContribution.json()).resolves.toMatchObject({
      error: "Tell us how you contributed.",
    });
    expect(postDiscord).not.toHaveBeenCalled();
    expect(storeSubmission).not.toHaveBeenCalled();
  });

  it("rejects an unreadable or oversized body", async () => {
    const { deps, postDiscord } = harness();
    const unreadable = await handleContributorSubmit(post("{"), deps);
    expect(unreadable.status).toBe(400);

    const oversized = await handleContributorSubmit(
      post("x".repeat(CONTRIBUTOR_BODY_MAX + 1)),
      deps,
    );
    expect(oversized.status).toBe(400);
    await expect(oversized.json()).resolves.toMatchObject({ error: "That submission is too long." });
    expect(postDiscord).not.toHaveBeenCalled();
  });

  it("returns a silent 200 for honeypot hits without Discord or Blob", async () => {
    const { deps, postDiscord, storeSubmission } = harness();
    const response = await handleContributorSubmit(post({
      ...submission,
      company: "acme",
    }), deps);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
    expect(postDiscord).not.toHaveBeenCalled();
    expect(storeSubmission).not.toHaveBeenCalled();
  });

  it("rejects non-POST requests", async () => {
    const response = await handleContributorSubmit(
      new Request("https://fractalnyc.com/api/contributor-submit"),
    );
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("POST");
  });
});

describe("contributor submission records", () => {
  it("writes one private JSON object under contributor-submissions/", async () => {
    const put = vi.fn(async (_pathname: string, body: string) => {
      void body;
      return { url: "https://blob.example/submission" };
    });
    await storeContributorSubmission({
      timestamp: NOW,
      ...submission,
    }, { put, token: "blob-token", randomId: () => "submission-1" });

    expect(put).toHaveBeenCalledWith(
      "contributor-submissions/2026-12-12T04-46-00-000Z_submission-1.json",
      expect.any(String),
      { access: "private", contentType: "application/json", token: "blob-token" },
    );
    expect(JSON.parse(put.mock.calls[0][1])).toMatchObject({
      name: "Ada Lovelace",
      contribution: submission.contribution,
    });
  });

  it("does not write when the blob token is missing", async () => {
    const put = vi.fn();
    await storeContributorSubmission({
      timestamp: NOW,
      ...submission,
    }, { put, token: undefined });
    expect(put).not.toHaveBeenCalled();
  });
});
