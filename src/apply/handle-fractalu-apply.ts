import type { FractalUCatalog } from "../data/fractalu.js";
import { isSafeFractalUUrl } from "../content/normalize-fractalu.js";
import { APPLY_BODY_MAX, validateApplyInput } from "./validate-apply-input.js";
import { resolveFractalUCatalog } from "./resolve-fractalu-catalog.js";
import { lookupWelcomeContact, rememberWelcomedContact, sendFractaluWelcome, type WelcomeContactState, type WelcomeSend } from "./send-fractalu-welcome.js";
import { storeFractaluSignup, type FractalUSignupRecord } from "./store-fractalu-signup.js";

const STEP_TIMEOUT_MS = 5_000;

export interface ApplyHandlerDeps {
  env?: Record<string, string | undefined>;
  now?: () => Date;
  loadCatalog?: (env: Record<string, string | boolean | undefined>) => Promise<FractalUCatalog>;
  sendEmail?: (message: WelcomeSend) => Promise<void>;
  lookupContact?: (email: string) => Promise<WelcomeContactState>;
  rememberContact?: (email: string) => Promise<void>;
  storeSignup?: (record: FractalUSignupRecord) => Promise<void>;
}

function json(body: unknown, status: number): Response {
  return Response.json(body, { status });
}

/** Finish the attempt, but never let a failed or stuck side effect hold the redirect. */
async function bestEffort(task: Promise<void>, label: string): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      task,
      new Promise<void>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timed out")), STEP_TIMEOUT_MS);
      }),
    ]);
  } catch (error) {
    console.error(`[fractalu-apply] ${label} failed`, error);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function handleFractaluApply(
  request: Request,
  deps: ApplyHandlerDeps = {},
): Promise<Response> {
  if (request.method !== "POST") {
    return json({ ok: false, error: "Method not allowed." }, 405);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declaredLength) && declaredLength > APPLY_BODY_MAX) {
    return json({ ok: false, error: "That application is too long." }, 400);
  }

  let payload: unknown;
  try {
    const text = await request.text();
    if (text.length > APPLY_BODY_MAX) {
      return json({ ok: false, error: "That application is too long." }, 400);
    }
    payload = JSON.parse(text);
  } catch {
    return json({ ok: false, error: "Enter your email." }, 400);
  }

  const parsed = validateApplyInput(payload);
  if (!parsed.ok) return json({ ok: false, error: parsed.error }, 400);

  const env = deps.env ?? process.env;
  const catalog = await (deps.loadCatalog ?? resolveFractalUCatalog)(env);
  const course = catalog.courses.find((item) => item.id === parsed.value.slug);
  if (!course || !isSafeFractalUUrl(course.applicationUrl)) {
    return json({ ok: false, error: "That class is not open for applications." }, 404);
  }

  if (!parsed.value.honeypot) {
    const record: FractalUSignupRecord = {
      timestamp: (deps.now?.() ?? new Date()).toISOString(),
      email: parsed.value.email,
      classSlug: course.id,
      classTitle: course.title,
    };
    const sendEmail = deps.sendEmail
      ?? ((message: WelcomeSend) => sendFractaluWelcome(message, env));
    const lookupContact = deps.lookupContact
      ?? ((email: string) => lookupWelcomeContact(email, env));
    const rememberContact = deps.rememberContact
      ?? ((email: string) => rememberWelcomedContact(email, env));
    const storeSignup = deps.storeSignup
      ?? ((entry: FractalUSignupRecord) => storeFractaluSignup(entry, { token: env.BLOB_READ_WRITE_TOKEN }));
    let contactState: WelcomeContactState = "unknown";
    try {
      contactState = await lookupContact(parsed.value.email);
    } catch (error) {
      console.error("[fractalu-apply] contact lookup failed", error);
    }
    await Promise.all([
      bestEffort((async () => {
        if (contactState === "existing") return;
        await sendEmail({ to: parsed.value.email });
        if (contactState === "new") await rememberContact(parsed.value.email);
      })(), "welcome email"),
      bestEffort(storeSignup(record), "signup record"),
    ]);
  }

  return json({ ok: true, redirectUrl: course.applicationUrl }, 200);
}
