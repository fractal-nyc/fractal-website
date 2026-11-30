import { handleFractaluApply } from "../src/apply/handle-fractalu-apply";

/** Vercel Node function. The SPA rewrite excludes /api so this route stays reachable. */
export default {
  async fetch(request: Request): Promise<Response> {
    return handleFractaluApply(request);
  },
};
