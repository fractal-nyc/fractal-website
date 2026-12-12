import { FRACTALU_CATALOG, type FractalUCatalog } from "../data/fractalu.js";
import { normalizeFractalUCatalog } from "../content/normalize-fractalu.js";
import { createPublishedSanityClient } from "./client.js";
import { getSanityPublicConfig, type SanityPublicConfig } from "./env.js";
import { FRACTALU_CATALOG_QUERY } from "./queries.js";
import type { FRACTALU_CATALOG_QUERYResult } from "./sanity.types.js";

export async function loadPublishedFractalUCatalog(
  config?: SanityPublicConfig,
): Promise<FractalUCatalog | null> {
  const resolved = config ?? getSanityPublicConfig().config;
  if (!resolved) return null;
  const client = createPublishedSanityClient(resolved);
  const result = await client.fetch<FRACTALU_CATALOG_QUERYResult>(FRACTALU_CATALOG_QUERY);
  return normalizeFractalUCatalog(result, FRACTALU_CATALOG);
}
