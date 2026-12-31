import type { Competition } from "../events/model";
import { entries, raffleOf, splits } from "./application";
import type { Entry } from "./fair";

/** Un resultado ya decidido. Las animaciones reciben esto y no pueden cambiarlo. */
export type Outcome = {
  /** Cambia con cada sorteo. También da variedad estable a la animación. */
  key: string;
  place: number;
  prize: string;
  pool: Entry[];
  winner: string;
  /** Solo en repartos: los equipos completos. */
  teams?: { name: string; members: string[] }[];
};
export type Step = {
  outcome: Outcome;
  before: Competition;
  after: Competition;
};

/**
 * Compara lo que se ve con lo que se guardó y devuelve los sorteos que faltan
 * por mostrar. Sirve igual para quien organiza y para quien mira en vivo.
 */
export function steps(shown: Competition, saved: Competition): Step[] {
  if (saved.format !== "wheel") return [];
  if (splits(saved)) {
    if (shown.awards.length || !saved.awards.length) return [];
    const names = [...new Set(saved.prizes)];
    return [
      {
        before: shown,
        after: saved,
        outcome: {
          key: "teams" + saved.awards[0].at,
          place: 0,
          prize: "",
          pool: entries(shown),
          winner: "",
          teams: names.map((name) => ({
            name,
            members: saved.awards
              .filter((a) => a.prize === name)
              .map((a) => a.name),
          })),
        },
      },
    ];
  }
  const repeated = saved.voided?.length ?? 0;
  if (
    repeated === (shown.voided?.length ?? 0) + 1 &&
    saved.awards.length === shown.awards.length
  ) {
    const old = saved.voided![repeated - 1];
    const place = saved.awards.findIndex(
      (a, i) =>
        shown.awards[i]?.name === old.name && a.at !== shown.awards[i].at,
    );
    if (place < 0) return [];
    return [step({ ...shown, voided: saved.voided }, shown, saved, place)];
  }
  if (repeated !== (shown.voided?.length ?? 0)) return [];
  const list: Step[] = [];
  let before = shown;
  for (let n = shown.awards.length; n < saved.awards.length; n++) {
    const after = {
      ...saved,
      awards: saved.awards.slice(0, n + 1),
    };
    list.push(step(before, before, after, n));
    before = after;
  }
  return list.filter(({ outcome: o }) =>
    o.pool.some((entry) => entry.name === o.winner),
  );
}
function step(
  source: Competition,
  before: Competition,
  after: Competition,
  place: number,
): Step {
  const { name, prize, at } = after.awards[place];
  return {
    before,
    after,
    outcome: {
      key: raffleOf(after).mode + at + name,
      place,
      prize,
      pool: entries(source),
      winner: name,
    },
  };
}
