import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { FRACTALU_CATALOG, type FractalUCatalog } from "@/data/fractalu";
import { handleFractaluApply } from "@/apply/handle-fractalu-apply";
import { sendFractaluWelcome, fractaluFromAddress } from "@/apply/send-fractalu-welcome";
import { storeFractaluSignup } from "@/apply/store-fractalu-signup";
import {
  DEFAULT_FRACTALU_FROM_EMAIL,
  DEFAULT_FRACTALU_REPLY_TO,
  FRACTALU_SUBSTACK_URL,
  buildFractaluWelcomeEmail,
  replyToForFrom,
} from "@/content/fractalu-welcome-email";
import fractaluApplyFunction from "../../api/fractalu-apply";

const course = FRACTALU_CATALOG.courses.find((item) => item.id === "mission-driven-money")!;

function post(body: unknown, init: RequestInit = {}) {
  return new Request("https://fractalnyc.com/api/fractalu-apply", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    ...init,
  });
}

function harness(catalog: FractalUCatalog = FRACTALU_CATALOG) {
  const sendEmail = vi.fn(async () => undefined);
  const storeSignup = vi.fn(async () => undefined);
  const deps = {
    env: {},
    now: () => new Date("2026-11-30T14:40:00.000Z"),
    loadCatalog: async () => catalog,
    sendEmail,
    storeSignup,
  };
  return { deps, sendEmail, storeSignup };
}

describe("Fractal U apply function", () => {
  it("exposes a Vercel fetch handler and keeps /api out of the SPA rewrite", () => {
    expect(typeof fractaluApplyFunction.fetch).toBe("function");
    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), "vercel.json"), "utf8")) as {
      rewrites: Array<{ source: string; destination: string }>;
    };
    const spa = vercel.rewrites.find((rewrite) => rewrite.destination === "/index.html");
    expect(spa?.source).toContain("api(?:/|$)");
    expect("/api/fractalu-apply".match(new RegExp(`^${spa?.source}$`))).toBeNull();
  });

  it("sends one welcome email, records the signup, and returns the teacher's form", async () => {
    const { deps, sendEmail, storeSignup } = harness();
    const response = await handleFractaluApply(post({
      name: "Ada Lovelace",
      email: "Ada@Example.com",
      slug: "mission-driven-money",
    }), deps);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true, redirectUrl: course.applicationUrl });
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledWith({
      to: "ada@example.com",
      name: "Ada Lovelace",
      classTitle: course.title,
    });
    expect(storeSignup).toHaveBeenCalledWith({
      timestamp: "2026-11-30T14:40:00.000Z",
      name: "Ada Lovelace",
      email: "ada@example.com",
      classSlug: "mission-driven-money",
      classTitle: course.title,
    });
  });

  it("still returns the form when the email or the signup record fails", async () => {
    const emailDown = harness();
    emailDown.sendEmail.mockRejectedValue(new Error("resend down"));
    const stored = await handleFractaluApply(post({
      name: "Ada Lovelace",
      email: "ada@example.com",
      slug: "mission-driven-money",
    }), emailDown.deps);
    expect(stored.status).toBe(200);
    expect(emailDown.storeSignup).toHaveBeenCalledTimes(1);

    const blobDown = harness();
    blobDown.storeSignup.mockRejectedValue(new Error("blob down"));
    const emailed = await handleFractaluApply(post({
      name: "Ada Lovelace",
      email: "ada@example.com",
      slug: "mission-driven-money",
    }), blobDown.deps);
    expect(emailed.status).toBe(200);
    expect(blobDown.sendEmail).toHaveBeenCalledTimes(1);
    await expect(emailed.json()).resolves.toMatchObject({ redirectUrl: course.applicationUrl });
  });

  it("rejects a bad email and an unknown class without sending", async () => {
    const { deps, sendEmail, storeSignup } = harness();
    const invalid = await handleFractaluApply(post({
      name: "Ada",
      email: "not-an-email",
      slug: "mission-driven-money",
    }), deps);
    expect(invalid.status).toBe(400);
    expect(sendEmail).not.toHaveBeenCalled();

    const missing = await handleFractaluApply(post({
      name: "Ada",
      email: "ada@example.com",
      slug: "not-a-class",
    }), deps);
    expect(missing.status).toBe(404);
    expect(storeSignup).not.toHaveBeenCalled();
  });

  it("skips the email and the record when the honeypot is filled, then still redirects", async () => {
    const { deps, sendEmail, storeSignup } = harness();
    const response = await handleFractaluApply(post({
      name: "Ada Lovelace",
      email: "ada@example.com",
      slug: "mission-driven-money",
      company: "acme",
    }), deps);
    expect(response.status).toBe(200);
    expect(sendEmail).not.toHaveBeenCalled();
    expect(storeSignup).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({ redirectUrl: course.applicationUrl });
  });

  it("refuses a class whose application URL is not http(s)", async () => {
    const { deps, sendEmail } = harness({
      ...FRACTALU_CATALOG,
      courses: [{ ...course, applicationUrl: "javascript:alert(1)" }],
    });
    const response = await handleFractaluApply(post({
      name: "Ada",
      email: "ada@example.com",
      slug: course.id,
    }), deps);
    expect(response.status).toBe(404);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects non-POST requests", async () => {
    const response = await handleFractaluApply(new Request("https://fractalnyc.com/api/fractalu-apply"));
    expect(response.status).toBe(405);
  });
});

describe("Fractal U welcome email", () => {
  it("greets by first name, names the class, and links the Substack placeholder", () => {
    const email = buildFractaluWelcomeEmail({
      name: "Ada Lovelace",
      classTitle: `Mission <Money> & "more"`,
    });
    expect(email.subject).toContain("Mission <Money>");
    expect(email.text).toContain("Hi Ada,");
    expect(email.text).toContain("Mission <Money> & \"more\"");
    expect(email.text).toContain(FRACTALU_SUBSTACK_URL);
    expect(email.html).toContain("Hi Ada,");
    expect(email.html).toContain("Mission &lt;Money&gt; &amp; &quot;more&quot;");
    expect(email.html).toContain(`href="${FRACTALU_SUBSTACK_URL}"`);
    expect(email.html).not.toContain("<Money>");
  });

  it("defaults the sender to Priya and lets FRACTALU_FROM_EMAIL override From and reply-to", async () => {
    expect(fractaluFromAddress({})).toBe(DEFAULT_FRACTALU_FROM_EMAIL);
    expect(replyToForFrom(DEFAULT_FRACTALU_FROM_EMAIL)).toBe(DEFAULT_FRACTALU_REPLY_TO);

    const send = vi.fn(async () => ({ data: { id: "email_1" }, error: null }));
    await sendFractaluWelcome(
      { to: "ada@example.com", name: "Ada Lovelace", classTitle: course.title },
      { RESEND_API_KEY: "re_test", FRACTALU_FROM_EMAIL: "Priya Rose <priya@fractalnyc.com>" },
      { emails: { send } },
    );
    expect(send).toHaveBeenCalledWith(expect.objectContaining({
      from: "Priya Rose <priya@fractalnyc.com>",
      replyTo: "priya@fractalnyc.com",
      to: ["ada@example.com"],
      subject: expect.stringContaining(course.title),
    }));

    const skipped = vi.fn();
    await sendFractaluWelcome(
      { to: "ada@example.com", name: "Ada", classTitle: course.title },
      {},
      { emails: { send: skipped } },
    );
    expect(skipped).not.toHaveBeenCalled();
  });
});

describe("Fractal U signup records", () => {
  it("writes one private JSON object under fractalu-signups/", async () => {
    const put = vi.fn(async (_pathname: string, body: string) => {
      void body;
      return { url: "https://blob.example/signup" };
    });
    await storeFractaluSignup({
      timestamp: "2026-11-30T14:40:00.000Z",
      name: "Ada Lovelace",
      email: "ada@example.com",
      classSlug: "mission-driven-money",
      classTitle: course.title,
    }, { put, token: "blob-token", randomId: () => "signup-1" });

    expect(put).toHaveBeenCalledWith(
      "fractalu-signups/2026-11-30T14-40-00-000Z_mission-driven-money_signup-1.json",
      expect.any(String),
      { access: "private", contentType: "application/json", token: "blob-token" },
    );
    const body = JSON.parse(put.mock.calls[0][1]);
    expect(body).toMatchObject({ email: "ada@example.com", classSlug: "mission-driven-money" });
  });

  it("does not write when the blob token is missing", async () => {
    const put = vi.fn();
    await storeFractaluSignup({
      timestamp: "2026-11-30T14:40:00.000Z",
      name: "Ada",
      email: "ada@example.com",
      classSlug: "mission-driven-money",
      classTitle: course.title,
    }, { put, token: undefined });
    expect(put).not.toHaveBeenCalled();
  });
});
