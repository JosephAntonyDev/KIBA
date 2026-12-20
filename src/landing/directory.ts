import type { Competition } from "../events/model";
import { apiBase } from "../shared/http";

export const filters = {
  todos: "Todos",
  torneos: "Torneos",
  sorteos: "Sorteos",
};
export type Filter = keyof typeof filters;
export type Listing = Pick<
  Competition,
  "id" | "title" | "game" | "format" | "cover"
> & {
  playerCount: number;
  status: "Pendiente" | "En curso" | "Finalizado";
};
export type Directory = (
  type: Filter,
  before: number | null,
  signal: AbortSignal,
) => Promise<{ items: Listing[]; next: number | null }>;

export const publicEvents: Directory = async (type, before, signal) => {
  const query = new URLSearchParams({ type });
  if (before !== null) query.set("before", String(before));
  const response = await fetch(apiBase + "/public/events?" + query, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  });
  if (!response.ok) throw Error("No se pudieron cargar los eventos.");
  return response.json();
};
