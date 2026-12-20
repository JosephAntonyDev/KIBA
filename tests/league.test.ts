import { test } from "node:test";
import assert from "node:assert/strict";
import { schedule } from "../src/tournament/schedule";
import { standings } from "../src/tournament/domain";
import { record } from "../src/tournament/application";
import { demo } from "../src/events/demo";

test("Calendarios equilibrados, sin rivales repetidos ni dos duelos simultáneos", () => {
  for (let n = 2; n <= 50; n++) {
    for (let k = n % 2 ? 2 : 1; k < n; k += n % 2 ? 2 : 1) {
      const pairs = new Set<string>(),
        counts = Array(n).fill(0);
      for (const day of schedule(n, k)) {
        const busy = new Set<number>();
        for (const [a, b] of day) {
          busy.add(a);
          busy.add(b);
          counts[a]++;
          counts[b]++;
          pairs.add([a, b].sort().join("-"));
        }
        assert.equal(busy.size, 2 * day.length);
      }
      assert.equal(pairs.size, (n * k) / 2);
      assert(counts.every((c) => c === k));
    }
  }
});
test("La meta se asegura por orden de registro y el podio espera al cierre", () => {
  let e = {
    ...demo[3],
    players: ["A", "B", "C", "D"],
    format: "league" as const,
    plan: { target: 3, minutes: 10, opponents: 2 },
  };
  const games = standings(e.players, {}, e.plan).games.reverse();
  for (const [i, g] of games.entries()) {
    e = record(e, g.id, i ? g.a : g.b);
    if (i < games.length - 1) assert.equal(e.awards.length, 0);
  }
  assert.equal(e.awards[0].name, games[0].b);
  assert.equal(standings(e.players, {}, e.plan).leader, undefined);
});
test("Doce personas juegan doce duelos cortos o 66 completos", () => {
  assert.equal(schedule(12, 2).flat().length, 12);
  assert.equal(schedule(12).flat().length, 66);
});
