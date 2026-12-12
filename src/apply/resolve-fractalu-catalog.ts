import type { FractalUCatalog } from "../data/fractalu.js";
import { FRACTALU_CATALOG } from "../data/fractalu.js";
import { getSanityPublicConfig } from "../sanity/env.js";
import { loadPublishedFractalUCatalog } from "../sanity/load-fractalu.js";

/**
 * Same lookup the Education page uses: published Sanity catalog when it is
 * configured and valid, otherwise the bundled snapshot.
 */
export async function resolveFractalUCatalog(
  env: Record<string, string | boolean | undefined>,
): Promise<FractalUCatalog> {
  const { config } = getSanityPublicConfig(env);
  if (!config) return FRACTALU_CATALOG;
  try {
    return (await loadPublishedFractalUCatalog(config)) ?? FRACTALU_CATALOG;
  } catch (error) {
    console.error("[fractalu-apply] published catalog unavailable; using the local snapshot", error);
    return FRACTALU_CATALOG;
  }
}
