import type { Award, Competition } from "../events/model";
import {
  balance,
  randomTeams,
  pickWeighted,
  type Entry,
  type RandomSource,
} from "./fair";
export type { RandomSource } from "./fair";

/**
 * Para agregar un modo: declara aquí si elige ganadores o reparte a todos y
 * registra su animación en la web. El sorteo, el registro y la verificación
 * no cambian.
 */
export const modes = {
  wheel: { name: "Ruleta", kind: "pick" },
  race: { name: "Carrera de espíritus", kind: "pick" },
  elimination: { name: "Eliminación", kind: "pick" },
  teams: { name: "Equipos", kind: "split" },
} as const;
export type Mode = keyof typeof modes;
export type Exclusion = "event" | "clan" | "none";
export type Raffle = {
  mode: Mode;
  teamMethod?: "random" | "balanced";
  rule?: "first" | "third" | "last";
  spirit?: "mix" | "fox" | "flame" | "owl";
  palette?: "aurora" | "sunset" | "frost";
  /** Quién deja de participar: quien ya ganó aquí, también en sorteos anteriores del clan, o nadie. */
  exclude: Exclusion;
  /** Boletos por persona. Sin valor equivale a uno. */
  weights?: Record<string, number>;
  /** Ganadores anteriores del clan, fijados al crear el sorteo. */
  blocked?: string[];
  /** Nivel de cada persona, fijado al repartir equipos. */
  strength?: Record<string, number>;
  /** Huella de la semilla del próximo sorteo. */
  commitment?: string;
};
export type Voided = Award & { reason: string };

export const raffleOf = (e: Competition): Raffle =>
  e.raffle ?? { mode: "wheel", exclude: "event" };
export const splits = (e: Competition) =>
  modes[raffleOf(e).mode].kind === "split";

export function teamCounts(count: number) {
  const options: number[] = [];
  for (let teams = 2; teams <= count / 2; teams++)
    if (count % teams === 0) options.push(teams);
  return options;
}
export function teamIssue(count: number, teams: number) {
  if (!teamCounts(count).includes(teams))
    return "Para formar equipos iguales, ajusta los participantes o el número de equipos. Cada equipo necesita al menos 2 jugadores.";
}

export function eligible(e: Competition) {
  const { exclude, blocked } = raffleOf(e);
  const out = new Set((e.voided ?? []).map((v) => v.name));
  if (exclude !== "none") for (const a of e.awards) out.add(a.name);
  for (const name of blocked ?? []) out.add(name);
  return e.players.filter((name) => !out.has(name));
}
export function entries(e: Competition): Entry[] {
  const { weights } = raffleOf(e);
  return eligible(e).map((name) => ({ name, weight: weights?.[name] ?? 1 }));
}
export function chance(pool: Entry[], name: string) {
  const total = pool.reduce((sum, x) => sum + x.weight, 0);
  return (pool.find((x) => x.name === name)?.weight ?? 0) / total;
}

/** Decide un sorteo. `index` es la posición de quien gana dentro de los elegibles. */
export function draw(e: Competition, random: RandomSource) {
  const at = Date.now();
  if (splits(e)) {
    if (e.awards.length) throw Error("Sorteo completo");
    const pool = eligible(e);
    const { strength = {} } = raffleOf(e);
    const issue = teamIssue(pool.length, e.prizes.length);
    if (issue) throw Error(issue);
    const groups =
      raffleOf(e).teamMethod === "random"
        ? randomTeams(pool, e.prizes.length, random)
        : balance(pool, strength, e.prizes.length, random);
    const awards = groups.flatMap((team, i) =>
      team.map((name) => ({ name, prize: e.prizes[i], at })),
    );
    return {
      index: -1,
      event: { ...e, awards, prizes: awards.map((a) => a.prize) },
    };
  }
  const pool = entries(e);
  const prize = e.prizes[e.awards.length];
  if (!pool.length || prize === undefined) throw Error("Sorteo completo");
  const index = pickWeighted(pool, random);
  const award = { name: pool[index].name, prize, at };
  return { index, event: { ...e, awards: [...e.awards, award] } };
}

/** Anula un premio con motivo y elige a otra persona. Quien sale no vuelve a entrar. */
export function redraw(
  e: Competition,
  place: number,
  reason: string,
  random: RandomSource,
) {
  const old = e.awards[place];
  if (!old || splits(e)) throw Error("Ese premio no se puede repetir.");
  const pool = entries({
    ...e,
    voided: [...(e.voided ?? []), { ...old, reason }],
  });
  if (!pool.length) throw Error("No quedan participantes para repetir.");
  const index = pickWeighted(pool, random);
  const award = { name: pool[index].name, prize: old.prize, at: Date.now() };
  return {
    index,
    event: {
      ...e,
      voided: [...(e.voided ?? []), { ...old, reason }],
      awards: e.awards.map((a, i) => (i === place ? award : a)),
    },
  };
}
