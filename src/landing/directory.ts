import type { Competition } from "../events/model";
import type { Mode } from "../raffle/application";
import { apiBase } from "../shared/http";

export const filters = {
  todos: "Todos",
  torneos: "Torneos",
  sorteos: "Sorteos",
};
export type Filter = keyof typeof filters;
export const statuses = ["Pendiente", "En curso", "Finalizado"] as const;
export type Criteria = {
  clan?: string;
  q: string;
  game: string;
  status: "" | (typeof statuses)[number];
};
export const emptyCriteria: Criteria = { q: "", game: "", status: "" };
export type Listing = Pick<
  Competition,
  "id" | "title" | "game" | "format" | "cover"
> & {
  playerCount: number;
  status: (typeof statuses)[number];
  clan?: { id: string; name: string; logo: string };
  mode?: Mode;
  startsAt?: number;
  /** Primer lugar de un torneo terminado. */
  champion?: string;
  finishedAt?: number;
};
export type Directory = (
  type: Filter,
  before: number | null,
  signal: AbortSignal,
  criteria?: Criteria,
) => Promise<{ items: Listing[]; next: number | null }>;

export const publicEvents: Directory = async (
  type,
  before,
  signal,
  { q, game, status, clan } = emptyCriteria,
) => {
  const query = new URLSearchParams({ type });
  if (clan) query.set("clan", clan);
  if (q.trim()) query.set("q", q.trim());
  if (game) query.set("game", game);
  if (status) query.set("status", status);
  if (before !== null) query.set("before", String(before));
  const response = await fetch(apiBase + "/public/events?" + query, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  });
  if (!response.ok) throw Error("No se pudieron cargar los eventos.");
  return response.json();
};
