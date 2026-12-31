import type { Raffle } from "./application";
import type { Outcome } from "./outcome";
import { randomFrom } from "../brand/crest";

// Only the award from the server counts. Every viewer sees the same intermediate stops.
export function spinSequence(
  outcome: Outcome,
  rule: Raffle["rule"],
): Outcome[] {
  const random = randomFrom(outcome.key);
  const stop = (name: string, index: number, pool = outcome.pool) => ({
    ...outcome,
    pool,
    winner: name,
    key: outcome.key + "-" + index,
  });
  if (rule === "third") {
    const practice = (i: number) =>
      stop(outcome.pool[Math.floor(random() * outcome.pool.length)].name, i);
    return [practice(0), practice(1), outcome];
  }
  if (rule !== "last") return [outcome];
  let pool = outcome.pool;
  const spins: Outcome[] = [];
  while (pool.length > 1) {
    const others = pool.filter((e) => e.name !== outcome.winner);
    const loser = others[Math.floor(random() * others.length)];
    spins.push(stop(loser.name, spins.length, pool));
    pool = pool.filter((e) => e !== loser);
  }
  return spins;
}
