import { put } from "@vercel/blob";

export interface FractalUSignupRecord {
  timestamp: string;
  name: string;
  email: string;
  classSlug: string;
  classTitle: string;
}

export interface SignupStore {
  put?: (
    pathname: string,
    body: string,
    options: { access: "private"; contentType: string; token: string },
  ) => Promise<unknown>;
  token?: string;
  randomId?: () => string;
}

export async function storeFractaluSignup(
  record: FractalUSignupRecord,
  store: SignupStore = {},
): Promise<void> {
  const token = "token" in store ? store.token : process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    console.error("[fractalu-apply] BLOB_READ_WRITE_TOKEN is not set; signup was not recorded");
    return;
  }
  const stamp = record.timestamp.replace(/[:.]/g, "-");
  const id = store.randomId?.() ?? crypto.randomUUID();
  await (store.put ?? put)(
    `fractalu-signups/${stamp}_${record.classSlug}_${id}.json`,
    JSON.stringify(record),
    { access: "private", contentType: "application/json", token },
  );
}
