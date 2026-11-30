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
  FRACTAL_AI_ACCELERATOR_URL,
  FRACTALU_WELCOME_SUBJECT,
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

describe("FractalU apply function", () => {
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
      email: "Ada@Example.com",
      slug: "mission-driven-money",
    }), deps);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true, redirectUrl: course.applicationUrl });
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledWith({
      to: "ada@example.com",
    });
    expect(storeSignup).toHaveBeenCalledWith({
      timestamp: "2026-11-30T14:40:00.000Z",
      email: "ada@example.com",
      classSlug: "mission-driven-money",
      classTitle: course.title,
    });
  });

  it("still returns the form when the email or the signup record fails", async () => {
    const emailDown = harness();
    emailDown.sendEmail.mockRejectedValue(new Error("resend down"));
    const stored = await handleFractaluApply(post({
      email: "ada@example.com",
      slug: "mission-driven-money",
    }), emailDown.deps);
    expect(stored.status).toBe(200);
    expect(emailDown.storeSignup).toHaveBeenCalledTimes(1);

    const blobDown = harness();
    blobDown.storeSignup.mockRejectedValue(new Error("blob down"));
    const emailed = await handleFractaluApply(post({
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
      email: "not-an-email",
      slug: "mission-driven-money",
    }), deps);
    expect(invalid.status).toBe(400);
    expect(sendEmail).not.toHaveBeenCalled();

    const missing = await handleFractaluApply(post({
      email: "ada@example.com",
      slug: "not-a-class",
    }), deps);
    expect(missing.status).toBe(404);
    expect(storeSignup).not.toHaveBeenCalled();
  });

  it("skips the email and the record when the honeypot is filled, then still redirects", async () => {
    const { deps, sendEmail, storeSignup } = harness();
    const response = await handleFractaluApply(post({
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

describe("FractalU welcome email", () => {
  it("uses Priya's note, links the named places, and leaves Fractal Campus and the class unlinked", () => {
    const email = buildFractaluWelcomeEmail();
    expect(FRACTAL_AI_ACCELERATOR_URL).toBe("https://go.fractalaccelerator.com/fractalu-welcome-email");
    expect(email.subject).toBe(FRACTALU_WELCOME_SUBJECT);
    expect(email.text).toContain("Thanks for applying to FractalU (https://fractalnyc.com/education).");
    expect(email.text).toContain("So, what is Fractal (https://fractalnyc.com)?");
    expect(email.text).toContain(`Fractal AI Accelerator (${FRACTAL_AI_ACCELERATOR_URL})`);
    expect(email.text).toContain("Fractal Campus,");
    expect(email.text).not.toContain("Fractal Campus (http");
    expect(email.text).not.toContain(course.title);
    const signatureAt = email.text.indexOf("See you soon,\nPriya + the FractalU crew");
    const ps = "P.S. We'd love to get to know you. Say hi on Discord (https://discord.gg/GWFhSatyPX), or meet people via our opt-in directory on Cuties (https://cuties.app/community/fractal/directory).";
    expect(signatureAt).toBeGreaterThan(0);
    expect(email.text.slice(0, signatureAt)).not.toContain("Say hi on Discord");
    expect(email.text.indexOf(ps)).toBeGreaterThan(signatureAt);
    expect(email.text).toContain("Substack: https://fractaluniversity.substack.com/");
    expect(email.text).toContain("X: https://x.com/fractal_nyc");
    expect(email.html.indexOf("See you soon,")).toBeLessThan(email.html.indexOf("P.S. We'd love to get to know you."));
    expect(email.html).toContain('alt="Substack"');
    expect(email.html).toContain('alt="X"');
    expect(email.html).toContain('src="https://img.icons8.com/ios-filled/48/222222/substack.png"');
    expect(email.html).toContain('src="https://img.icons8.com/ios-glyphs/48/222222/twitterx.png"');
    expect(email.html).toContain('href="https://fractalnyc.com/education"');
    expect(email.html).toContain('href="https://fractalnyc.com"');
    expect(email.html).toContain(`href="${FRACTAL_AI_ACCELERATOR_URL}"`);
    expect(email.html).toContain('href="https://www.maximumnewyork.com/"');
    expect(email.html).toContain('href="https://supernuclear.substack.com/p/case-study-merlins-place"');
    expect(email.html).toContain('href="https://fractalnyc.com/events"');
    expect(email.html).toContain('href="https://discord.gg/GWFhSatyPX"');
    expect(email.html).toContain('href="https://cuties.app/community/fractal/directory"');
    expect(email.html).toContain("Fractal Campus");
    expect(email.html).not.toContain(">Fractal Campus</a>");
    expect(email.html).not.toContain(course.title);
  });

  it("defaults the sender to Priya and lets FRACTALU_FROM_EMAIL override From and reply-to", async () => {
    expect(fractaluFromAddress({})).toBe(DEFAULT_FRACTALU_FROM_EMAIL);
    expect(replyToForFrom(DEFAULT_FRACTALU_FROM_EMAIL)).toBe(DEFAULT_FRACTALU_REPLY_TO);

    const send = vi.fn(async () => ({ data: { id: "email_1" }, error: null }));
    await sendFractaluWelcome(
      { to: "ada@example.com" },
      { RESEND_API_KEY: "re_test", FRACTALU_FROM_EMAIL: "Priya Rose <priya@fractalnyc.com>" },
      { emails: { send } },
    );
    expect(send).toHaveBeenCalledWith(expect.objectContaining({
      from: "Priya Rose <priya@fractalnyc.com>",
      replyTo: "priya@fractalnyc.com",
      to: ["ada@example.com"],
      subject: FRACTALU_WELCOME_SUBJECT,
    }));

    const skipped = vi.fn();
    await sendFractaluWelcome(
      { to: "ada@example.com" },
      {},
      { emails: { send: skipped } },
    );
    expect(skipped).not.toHaveBeenCalled();
  });
});

describe("FractalU signup records", () => {
  it("writes one private JSON object under fractalu-signups/", async () => {
    const put = vi.fn(async (_pathname: string, body: string) => {
      void body;
      return { url: "https://blob.example/signup" };
    });
    await storeFractaluSignup({
      timestamp: "2026-11-30T14:40:00.000Z",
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
      email: "ada@example.com",
      classSlug: "mission-driven-money",
      classTitle: course.title,
    }, { put, token: undefined });
    expect(put).not.toHaveBeenCalled();
  });
});
