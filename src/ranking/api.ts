import type { Listing } from "../landing/directory";
import type { Season, Standing } from "./application";

export type Badge = { id: string; name: string; logo: string };
export type Row = Omit<Standing, "clan"> & { clan: Badge };
export type Board = {
  season: Season | null;
  seasons: string[];
  total: number;
  pages: number;
  points: { duel: number; tournament: number };
  items: Row[];
  mine: Row[];
};
export type Summary = {
  season: Season;
  leaders: Row[];
  next: Listing | null;
  live: Listing[];
  results: Listing[];
};
export type GameBoard = {
  game: string;
  tournaments: number;
  open: number;
  top: { position: number; points: number; clan: Badge }[];
};
export type GamesSummary = { season: Season; games: GameBoard[] };

export function seasonName(id: string) {
  const match = /^(\d{4})-T(\d)$/.exec(id);
  return match ? "Temporada " + match[2] + " de " + match[1] : "Histórico";
}
/** Para listas que ya dicen «Temporada» en su etiqueta. */
export function seasonShort(id: string) {
  return seasonName(id).replace("Temporada ", "");
}
