import type { Competition } from "./model";
export type Draft = Pick<
  Competition,
  "title" | "game" | "players" | "format" | "qualifiers" | "prizes"
>;
export function validate(d: Draft) {
  const { title, game, players, qualifiers, format, prizes } = d;
  if (!title || !game) return "Escribe un nombre y un juego.";
  if (players.length < 2 || players.length > 50)
    return "Usa entre 2 y 50 participantes.";
  if (
    format === "mixed" &&
    (![2, 4, 8, 16, 32].includes(qualifiers) || qualifiers >= players.length)
  )
    return "Elige menos clasificados que participantes.";
  if (
    players.some((n) => !n || n.length > 28) ||
    new Set(players.map((n) => n.normalize().toLowerCase())).size !==
      players.length
  )
    return "Usa nombres únicos de hasta 28 caracteres.";
  if (format === "wheel" && (!prizes.length || prizes.length > players.length))
    return "Agrega al menos un premio y como máximo uno por persona.";
}
export function create(draft: Draft, id: string): Competition {
  const { format } = draft;
  return {
    ...draft,
    id,
    results: {},
    awards: [],
    cover: format === "wheel" ? "gold" : format === "cup" ? "shadow" : "dragon",
  };
}
export function updateEvents(events: Competition[], next: Competition) {
  return events.some((x) => x.id === next.id)
    ? events.map((x) => (x.id === next.id ? next : x))
    : [next, ...events];
}
