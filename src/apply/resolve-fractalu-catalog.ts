import type { FractalUCatalog } from "../data/fractalu";
import { FRACTALU_CATALOG } from "../data/fractalu";
import { getSanityPublicConfig } from "../sanity/env";
import { loadPublishedFractalUCatalog } from "../sanity/load-fractalu";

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
