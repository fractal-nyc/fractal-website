import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { FRACTALU_CATALOG, type FractalUCatalog } from "@/data/fractalu";
import { handleFractaluApply } from "@/apply/handle-fractalu-apply";
import {
  DEFAULT_FRACTALU_FROM_EMAIL,
  DEFAULT_FRACTALU_WELCOME_TEMPLATE_ID,
  fractaluFromAddress,
  isExistingContactError,
  lookupWelcomeContact,
  rememberWelcomedContact,
  sendFractaluWelcome,
  type WelcomeContacts,
} from "@/apply/send-fractalu-welcome";
import { storeFractaluSignup } from "@/apply/store-fractalu-signup";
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

    // Vercel compiles this route to Node ESM. Extensionless relative imports
    // throw ERR_MODULE_NOT_FOUND on nodejs24.x, including the catalog modules
    // the handler loads.
    const relativeImports = /from\s+["'](\.[^"']+)["']/g;
    for (const file of [
      "api/fractalu-apply.ts",
      "src/apply/handle-fractalu-apply.ts",
      "src/apply/resolve-fractalu-catalog.ts",
      "src/apply/send-fractalu-welcome.ts",
      "src/apply/store-fractalu-signup.ts",
      "src/apply/validate-apply-input.ts",
      "src/sanity/load-fractalu.ts",
    ]) {
      const source = readFileSync(resolve(process.cwd(), file), "utf8");
      for (const match of source.matchAll(relativeImports)) {
        expect(match[1], file).toMatch(/\.(js|json)$/);
      }
    }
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

  it("sends the welcome once for a new contact and records every later application", async () => {
    const first = harness();
    const rememberContact = vi.fn(async () => undefined);
    const firstResponse = await handleFractaluApply(post({
      email: "Ada@Example.com",
      slug: "mission-driven-money",
    }), { ...first.deps, lookupContact: async () => "new", rememberContact });
    expect(firstResponse.status).toBe(200);
    expect(first.sendEmail).toHaveBeenCalledTimes(1);
    expect(rememberContact).toHaveBeenCalledWith("ada@example.com");
    expect(first.storeSignup).toHaveBeenCalledTimes(1);

    const repeat = harness();
    const repeatRemember = vi.fn(async () => undefined);
    const repeatResponse = await handleFractaluApply(post({
      email: "ada@example.com",
      slug: "drum-circle-101",
    }), { ...repeat.deps, lookupContact: async () => "existing", rememberContact: repeatRemember });
    expect(repeatResponse.status).toBe(200);
    expect(repeat.sendEmail).not.toHaveBeenCalled();
    expect(repeatRemember).not.toHaveBeenCalled();
    expect(repeat.storeSignup).toHaveBeenCalledWith(expect.objectContaining({
      email: "ada@example.com",
      classSlug: "drum-circle-101",
    }));
  });

  it("still redirects and sends when the contact lookup fails", async () => {
    const { deps, sendEmail, storeSignup } = harness();
    const response = await handleFractaluApply(post({
      email: "ada@example.com",
      slug: "mission-driven-money",
    }), {
      ...deps,
      lookupContact: async () => { throw new Error("contacts down"); },
      rememberContact: vi.fn(),
    });
    expect(response.status).toBe(200);
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(storeSignup).toHaveBeenCalledTimes(1);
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
  it("sends the published Resend template and does not inline html or text", async () => {
    expect(fractaluFromAddress({})).toBe(DEFAULT_FRACTALU_FROM_EMAIL);

    const send = vi.fn(async () => ({ data: { id: "email_1" }, error: null }));
    await sendFractaluWelcome(
      { to: "ada@example.com" },
      { RESEND_API_KEY: "re_test" },
      { emails: { send } },
    );
    expect(send).toHaveBeenCalledWith({
      from: DEFAULT_FRACTALU_FROM_EMAIL,
      to: ["ada@example.com"],
      template: { id: DEFAULT_FRACTALU_WELCOME_TEMPLATE_ID },
    });
  });

  it("lets env override the From address and the template id", async () => {
    const send = vi.fn(async () => ({ data: { id: "email_1" }, error: null }));
    await sendFractaluWelcome(
      { to: "ada@example.com" },
      {
        RESEND_API_KEY: "re_test",
        FRACTALU_FROM_EMAIL: "Priya Rose <priya@fractalnyc.com>",
        FRACTALU_WELCOME_TEMPLATE_ID: "8bf66c60-da7e-4e12-b491-362446827976",
      },
      { emails: { send } },
    );
    expect(send).toHaveBeenCalledWith({
      from: "Priya Rose <priya@fractalnyc.com>",
      to: ["ada@example.com"],
      template: { id: "8bf66c60-da7e-4e12-b491-362446827976" },
    });
  });

  it("skips the send when the Resend key is missing and throws when Resend returns an error", async () => {
    const skipped = vi.fn();
    await sendFractaluWelcome(
      { to: "ada@example.com" },
      {},
      { emails: { send: skipped } },
    );
    expect(skipped).not.toHaveBeenCalled();

    const failed = vi.fn(async () => ({ data: null, error: { message: "template unpublished" } }));
    await expect(sendFractaluWelcome(
      { to: "ada@example.com" },
      { RESEND_API_KEY: "re_test" },
      { emails: { send: failed } },
    )).rejects.toThrow("template unpublished");
  });

  it("treats a found contact as existing and a missing contact as new", async () => {
    const contacts = {
      get: vi.fn<WelcomeContacts["get"]>(async () => ({ data: { id: "contact_1" }, error: null })),
      create: vi.fn(),
    };
    await expect(lookupWelcomeContact("ada@example.com", { RESEND_API_KEY: "re_test" }, contacts)).resolves.toBe("existing");

    contacts.get.mockResolvedValueOnce({
      data: null,
      error: { message: "Not found", name: "not_found", statusCode: 404 },
    });
    await expect(lookupWelcomeContact("ada@example.com", { RESEND_API_KEY: "re_test" }, contacts)).resolves.toBe("new");
  });

  it("records a new contact as subscribed-false, with no topics and no segment", async () => {
    const contacts = {
      get: vi.fn(),
      create: vi.fn(async () => ({ data: { id: "contact_1" }, error: null })),
    };
    await rememberWelcomedContact("ada@example.com", {
      RESEND_API_KEY: "re_test",
      FRACTALU_RESEND_AUDIENCE_ID: "seg_applicants",
    }, contacts);
    expect(contacts.create).toHaveBeenCalledWith({
      email: "ada@example.com",
      unsubscribed: false,
    });
    expect(isExistingContactError({
      message: "Contact already exists",
      name: "validation_error",
      statusCode: 409,
    })).toBe(true);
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
