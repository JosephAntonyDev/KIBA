import { covers, preset } from "../shared/artwork";
import { opponentCount } from "../tournament/schedule";
import { validNames } from "../community/account";
import { modes, teamIssue } from "../raffle/application";
import type { Competition } from "./model";
export type Draft = { cover?: string } & Pick<
  Competition,
  | "visibility"
  | "clanId"
  | "clan"
  | "title"
  | "game"
  | "players"
  | "format"
  | "qualifiers"
  | "plan"
  | "prizes"
  | "startsAt"
  | "heroBans"
  | "wheelStyle"
  | "raffle"
>;
export function validate(d: Draft, changingRoster = false) {
  const { title, game, players, qualifiers, format, prizes } = d;
  if (
    d.wheelStyle &&
    (format !== "wheel" || (d.raffle && d.raffle.mode !== "wheel"))
  )
    return "El diseño solo se aplica a la ruleta.";
  if (!title || !game) return "Escribe un nombre y un juego.";
  if (players.length < 2 || players.length > 50)
    return "Usa entre 2 y 50 participantes.";
  if (
    format === "mixed" &&
    (![2, 4, 8, 16, 32].includes(qualifiers) || qualifiers >= players.length)
  )
    return "Elige menos clasificados que participantes.";
  if (
    d.plan &&
    d.plan.target > 3 * opponentCount(players.length, d.plan.opponents)
  )
    return "Baja la meta de puntos antes de quitar participantes.";
  if (!validNames(players)) return "Usa nombres únicos de hasta 28 caracteres.";
  if (
    !prizes.length ||
    prizes.length > players.length ||
    (["mixed", "cup"].includes(format) && prizes.length > 3)
  )
    return "Revisa el número de lugares.";
  if (d.raffle) {
    if (format !== "wheel")
      return "Las opciones de sorteo no aplican a torneos.";
    const drawn = "awards" in d && (d.awards as unknown[]).length > 0;
    if (modes[d.raffle.mode].kind === "split" && !drawn) {
      if (prizes.length < 2) return "Forma al menos dos equipos.";
      const issue = teamIssue(players.length, prizes.length);
      if (!changingRoster && issue) return issue;
      if (!validNames(prizes))
        return "Usa nombres de equipo distintos, de hasta 28 caracteres.";
    }
    const free = players.filter((n) => !d.raffle?.blocked?.includes(n)).length;
    if (!drawn && free < (d.raffle.exclude === "none" ? 1 : prizes.length))
      return "No alcanzan los participantes. Quita premios o permite a ganadores anteriores.";
  }
}
export function defaultCover(format: Competition["format"]) {
  return format === "wheel" ? "gold" : format === "cup" ? "shadow" : "dragon";
}
export function create(draft: Draft, id: string): Competition {
  const { format } = draft;
  return {
    ...draft,
    visibility: draft.visibility ?? "private",
    owned: true,
    id,
    results: {},
    awards: [],
    cover: preset(covers, draft.cover, defaultCover(format)),
  };
}
export function updateEvents(events: Competition[], next: Competition) {
  return events.some((x) => x.id === next.id)
    ? events.map((x) => (x.id === next.id ? next : x))
    : [next, ...events];
}
