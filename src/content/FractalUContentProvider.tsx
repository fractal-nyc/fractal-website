import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { FRACTALU_CATALOG, type FractalUCatalog } from "@/data/fractalu";
import { getSanityPublicConfig, type SanityPublicConfig } from "@/sanity/env";

const FractalUContentContext = createContext<FractalUCatalog>(FRACTALU_CATALOG);

export type FractalUContentStatus = "loading" | "ready";

const FractalUContentStatusContext = createContext<FractalUContentStatus>("ready");

interface FractalUContentProviderProps {
  children: ReactNode;
  initialCatalog?: FractalUCatalog;
  env?: Record<string, string | boolean | undefined>;
  loadCatalog?: (config: SanityPublicConfig) => Promise<FractalUCatalog | null>;
}

export function FractalUContentProvider({
  children,
  initialCatalog = FRACTALU_CATALOG,
  env = import.meta.env,
  loadCatalog,
}: FractalUContentProviderProps) {
  const [catalog, setCatalog] = useState(initialCatalog);
  const sanityConfigured = Boolean(getSanityPublicConfig(env).config);
  const [status, setStatus] = useState<FractalUContentStatus>(sanityConfigured ? "loading" : "ready");

  useEffect(() => {
    let active = true;
    const envResult = getSanityPublicConfig(env);
    if (!envResult.config) {
      if (envResult.reason && import.meta.env.DEV) {
        console.warn(`[fractalu] ${envResult.reason}`);
      }
      setStatus("ready");
      return () => { active = false; };
    }

    setStatus("loading");
    const loader = loadCatalog ?? (async (config: SanityPublicConfig) => {
      const { loadPublishedFractalUCatalog } = await import("@/sanity/load-fractalu");
      return loadPublishedFractalUCatalog(config);
    });

    void loader(envResult.config)
      .then((nextCatalog) => {
        if (active && nextCatalog) {
          setCatalog(nextCatalog);
        } else if (active && import.meta.env.DEV) {
          console.warn("[fractalu] Published catalog was invalid; using the local snapshot.");
        }
      })
      .catch((error: unknown) => {
        if (import.meta.env.DEV) {
          const detail = error instanceof Error ? error.message : "unknown error";
          console.warn(`[fractalu] Published catalog unavailable; using the local snapshot (${detail}).`);
        }
      })
      .finally(() => {
        if (active) setStatus("ready");
      });

    return () => { active = false; };
  }, [env, loadCatalog]);

  return (
    <FractalUContentContext.Provider value={catalog}>
      <FractalUContentStatusContext.Provider value={status}>
        {children}
      </FractalUContentStatusContext.Provider>
    </FractalUContentContext.Provider>
  );
}

export function useFractalUContent(): FractalUCatalog {
  return useContext(FractalUContentContext);
}

/** `loading` while a configured Sanity read is still in flight. Snapshot-only renders are `ready` immediately. */
export function useFractalUContentStatus(): FractalUContentStatus {
  return useContext(FractalUContentStatusContext);
}
