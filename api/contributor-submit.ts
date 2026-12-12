import { handleContributorSubmit } from "../src/people/handle-contributor-submit.js";

/** Vercel Node function. The SPA rewrite excludes /api so this route stays reachable. */
export default {
  async fetch(request: Request): Promise<Response> {
    return handleContributorSubmit(request);
  },
};
