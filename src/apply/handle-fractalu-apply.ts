import type { FractalUCatalog } from "../data/fractalu";
import { isSafeFractalUUrl } from "../content/normalize-fractalu";
import { APPLY_BODY_MAX, validateApplyInput } from "./validate-apply-input";
import { resolveFractalUCatalog } from "./resolve-fractalu-catalog";
import { sendFractaluWelcome, type WelcomeSend } from "./send-fractalu-welcome";
import { storeFractaluSignup, type FractalUSignupRecord } from "./store-fractalu-signup";

const STEP_TIMEOUT_MS = 5_000;

export interface ApplyHandlerDeps {
  env?: Record<string, string | undefined>;
  now?: () => Date;
  loadCatalog?: (env: Record<string, string | boolean | undefined>) => Promise<FractalUCatalog>;
  sendEmail?: (message: WelcomeSend) => Promise<void>;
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
    return json({ ok: false, error: "Enter your name and email." }, 400);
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
      name: parsed.value.name,
      email: parsed.value.email,
      classSlug: course.id,
      classTitle: course.title,
    };
    const sendEmail = deps.sendEmail
      ?? ((message: WelcomeSend) => sendFractaluWelcome(message, env));
    const storeSignup = deps.storeSignup
      ?? ((entry: FractalUSignupRecord) => storeFractaluSignup(entry, { token: env.BLOB_READ_WRITE_TOKEN }));
    await Promise.all([
      bestEffort(
        sendEmail({ to: parsed.value.email, name: parsed.value.name, classTitle: course.title }),
        "welcome email",
      ),
      bestEffort(storeSignup(record), "signup record"),
    ]);
  }

  return json({ ok: true, redirectUrl: course.applicationUrl }, 200);
}
