import { put } from "@vercel/blob";

export interface ContributorSubmissionRecord {
  timestamp: string;
  name: string;
  contribution: string;
  links: string;
  contact: string;
  notes: string;
}

export interface ContributorSubmissionStore {
  put?: (
    pathname: string,
    body: string,
    options: { access: "private"; contentType: string; token: string },
  ) => Promise<unknown>;
  token?: string;
  randomId?: () => string;
}

export async function storeContributorSubmission(
  record: ContributorSubmissionRecord,
  store: ContributorSubmissionStore = {},
): Promise<void> {
  const token = "token" in store ? store.token : process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    console.error("[contributor-submit] BLOB_READ_WRITE_TOKEN is not set; submission was not recorded");
    return;
  }
  const stamp = record.timestamp.replace(/[:.]/g, "-");
  const id = store.randomId?.() ?? crypto.randomUUID();
  await (store.put ?? put)(
    `contributor-submissions/${stamp}_${id}.json`,
    JSON.stringify(record),
    { access: "private", contentType: "application/json", token },
  );
}
