import { covers, logos, portraits } from "../shared/artwork";
import type { Competition } from "./model";
import { validate } from "./application";
import { splits } from "../raffle/application";
export function resetEvent(e: Competition): Competition {
  if (!e.owned) throw Error("Solo el creador puede reiniciar este evento.");
  const { voided, heroDuels, ...rest } = e;
  return {
    ...rest,
    results: {},
    awards: [],
    // Un reparto terminado repite el nombre del equipo por cada integrante.
    prizes: splits(e) ? [...new Set(e.prizes)] : e.prizes,
  };
}
export function editEvent(
  e: Competition,
  updates: Pick<
    Competition,
    | "title"
    | "game"
    | "cover"
    | "prizes"
    | "plan"
    | "visibility"
    | "startsAt"
    | "heroBans"
    | "wheelStyle"
    | "raffle"
  >,
): Competition {
  if (!e.owned) throw Error("Solo el creador puede editar este evento.");
  if (
    (e.awards.length || Object.keys(e.results).length) &&
    updates.prizes.length !== e.prizes.length
  )
    throw Error("Reinicia el evento antes de cambiar la cantidad de lugares.");
  if (!Object.hasOwn(covers, updates.cover))
    throw Error("Elige una portada del catálogo.");
  const next = {
    ...e,
    ...updates,
    awards: e.awards.map((a, i) => ({ ...a, prize: updates.prizes[i] })),
  };
  const issue = validate(next);
  if (issue) throw Error(issue);
  return next;
}
export function coverUrl(cover: string) {
  if (cover === "kiba") return "/kiba.svg";
  return [covers, logos, portraits].some((list) => Object.hasOwn(list, cover))
    ? "/" + cover + ".webp"
    : "/ronin.webp";
}
