import { test } from "node:test";
import assert from "node:assert/strict";
import { demo } from "../src/events/demo";
import { validate } from "../src/events/application";
import { draw } from "../src/raffle/application";
import { playoff, standings } from "../src/tournament/domain";
import { record } from "../src/tournament/application";
const players = Array.from({ length: 50 }, (_, i) => "P" + i);
test("Límites y nombres únicos", () => {
  assert.ok(validate({ ...demo[0], players: [...players, "otro"] }));
  assert.ok(validate({ ...demo[0], players: ["ABC", "abc"] }));
  assert.equal(validate({ ...demo[0], players }), undefined);
});
test("Eliminatorias con 2 a 50 jugadores, pases directos y bronce", () => {
  for (let n = 2; n <= 50; n++) {
    const results: Record<string, string> = {};
    for (let turn = 0; turn <= n; turn++) {
      const { rounds, podium } = playoff(players.slice(0, n), results);
      if (podium.length) {
        assert.equal(new Set(podium).size, Math.min(3, n));
        assert.equal(turn, n - 1 + Number(n >= 4));
        break;
      }
      const g = rounds.at(-1)!.games.find((g) => !g.winner)!;
      results[g.id] = g.a;
      assert.ok(turn < n);
    }
  }
});
test("Liga de 50 sin cruces repetidos", () => {
  const { games } = standings(players, {});
  assert.equal(new Set(games.map((g) => g.a + ":" + g.b)).size, 1225);
});
test("Empate triple, final y tercer puesto por tabla", () => {
  let e = { ...demo[3], players: ["A", "B", "C"], qualifiers: 2, results: {} };
  for (const [id, n] of [
    ["l0-1", "A"],
    ["l0-2", "C"],
    ["l1-2", "B"],
    ["k2-0", "B"],
  ])
    e = record(e, id, n);
  assert.deepEqual(
    e.awards.map((a) => a.name),
    ["B", "A", "C"],
  );
});
test("Rechaza el sobrante antes del módulo, excluye ganadores y respeta premios", () => {
  let e = { ...demo[2], players: ["A", "B", "C"] };
  const random = [4294967295, 2, 0, 0];
  for (let i = 0; i < 3; i++) e = draw(e, () => random.shift()!).event;
  assert.deepEqual(
    e.awards.map((a) => a.name),
    ["C", "A", "B"],
  );
  assert.deepEqual(
    e.awards.map((a) => a.prize),
    e.prizes,
  );
  assert.throws(() => draw(e, () => 0));
});
