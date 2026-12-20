import type { Session } from "../auth/ports";

export const apiBase = import.meta.env?.DEV
  ? "/v1"
  : "https://kiba-api.josephantonydev.workers.dev/v1";
export function apiClient(session: Session, base = apiBase) {
  async function request<T>(
    path: string,
    method = "GET",
    body?: unknown,
    refresh = false,
  ): Promise<T> {
    const token = await session.token(refresh).catch(() => {
      throw Error("No se pudo validar tu sesión. Vuelve a iniciar sesión.");
    });
    const response = await fetch(base + path, {
      method,
      headers: {
        Authorization: "Bearer " + token,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    if (response.status === 401 && !refresh)
      return request<T>(path, method, body, true);
    if (!response.ok) {
      const message = await response.json().catch(() => null);
      throw Error(message?.error ?? "No se pudo contactar con KIBA.");
    }
    return response.status === 204 ? (undefined as T) : response.json();
  }
  return request;
}
export type Http = ReturnType<typeof apiClient>;
import type { Snapshot } from "./snapshot";
export async function pages<T extends { id: string }>(
  http: Http,
  path: string,
) {
  const rows: Snapshot<T>[] = [];
  let cursor = "";
  for (;;) {
    const batch = await http<Snapshot<T>[]>(path + cursor);
    rows.push(...batch);
    if (batch.length < 20) return rows;
    cursor = "?after=" + encodeURIComponent(batch[batch.length - 1].data.id);
  }
}
