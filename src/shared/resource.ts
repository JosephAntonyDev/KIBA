import { useCallback, useEffect, useState } from "react";
import { apiBase } from "./http";

/** Lectura pública de la API, sin sesión. */
export async function publicGet<T>(path: string, signal?: AbortSignal) {
  const limit = AbortSignal.timeout(15000);
  const response = await fetch(apiBase + "/public" + path, {
    signal: signal ? AbortSignal.any([signal, limit]) : limit,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw Object.assign(
      Error(problem?.error ?? "No se pudo contactar con KIBA."),
      { status: response.status },
    );
  }
  return (await response.json()) as T;
}

type Read<T> = (path: string, signal: AbortSignal) => Promise<T>;
// Al volver a una página se muestra lo último leído mientras llega lo nuevo.
const cache = new Map<string, unknown>();
export function useResource<T>(
  path: string | null,
  read: Read<T> = publicGet,
  scope = "",
) {
  const id = scope + path;
  const [state, set] = useState<{ id: string; data?: T; error?: Problem }>({
    id,
    data: cache.get(id) as T | undefined,
  });
  const [turn, again] = useState(0);
  useEffect(() => {
    if (path === null) return;
    const controller = new AbortController();
    read(path, controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        cache.set(id, data);
        set({ id, data });
      },
      (error) => {
        if (!controller.signal.aborted)
          set((prev) => ({
            id,
            data: prev.id === id ? prev.data : (cache.get(id) as T | undefined),
            error,
          }));
      },
    );
    return () => controller.abort();
  }, [id, path, read, turn]);
  const reload = useCallback(() => again((n) => n + 1), []);
  const current =
    state.id === id ? state : { data: cache.get(id) as T | undefined };
  return {
    data: current.data,
    error: "error" in current ? current.error : undefined,
    loading: !current.data && !("error" in current && current.error),
    reload,
  };
}
export type Problem = Error & { status?: number };
