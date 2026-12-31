import {
  balance,
  randomTeams,
  fingerprint,
  pickWeighted,
  source,
} from "./fair";

/** Una línea del registro inalterable de sorteos, tal como la guarda la API. */
export type DrawEntry = {
  seq: number;
  nonce: string;
  at: number;
  previous: string;
  hash: string;
  body: {
    kind: "draw" | "redraw" | "reset";
    mode: string;
    entries: { name: string; weight: number }[];
    strength?: Record<string, number>;
    teams?: string[];
    teamMethod?: "balanced" | "random";
    winners: { name: string; prize: string }[];
    place?: number;
    replaced?: string;
    reason?: string;
    turn: number;
    commitment?: string;
    seed?: string;
  };
};

/** Repite en el navegador el cálculo del servidor y compara el resultado. */
export async function verify(entry: DrawEntry, log: DrawEntry[]) {
  const { seq, nonce, at, body, previous, hash } = entry;
  const earlier = log.find((e) => e.seq === seq - 1);
  const chained =
    previous === (earlier?.hash ?? "") &&
    hash ===
      (await fingerprint(
        [previous, seq, nonce, at, JSON.stringify(body)].join("|"),
      ));
  if (body.kind === "reset") return chained;
  if (!body.seed || (await fingerprint(body.seed)) !== body.commitment)
    return false;
  if (body.teams) {
    const random = await source(body.seed, nonce, body.turn, 420);
    const names = body.entries.map((e) => e.name);
    const teams =
      body.teamMethod === "random"
        ? randomTeams(names, body.teams.length, random)
        : balance(names, body.strength ?? {}, body.teams.length, random);
    const expected = teams.flatMap((names, i) =>
      names.map((name) => name + "|" + body.teams![i]),
    );
    const saved = body.winners.map((w) => w.name + "|" + w.prize);
    return chained && expected.join() === saved.join();
  }
  const random = await source(body.seed, nonce, body.turn, 8);
  return (
    chained &&
    body.entries[pickWeighted(body.entries, random)]?.name ===
      body.winners[0]?.name
  );
}
