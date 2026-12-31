import { test } from "node:test";
import assert from "node:assert/strict";
import { demo } from "../src/events/demo";
import type { Competition } from "../src/events/model";
import {
  chance,
  draw,
  entries,
  redraw,
  teamCounts,
} from "../src/raffle/application";
import { balance, fingerprint, source } from "../src/raffle/fair";
import {
  crossings,
  eliminationTimes,
  pegs,
  slices,
  spinTo,
  travel,
} from "../src/raffle/motion";
import { steps } from "../src/raffle/outcome";
import { spinSequence } from "../src/raffle/sequence";
import { position, racePaths } from "../src/raffle/race";
import { verify, type DrawEntry } from "../src/raffle/verify";

const players = ["Akira", "Kuro", "Neko", "Blaze", "Yuki", "Zen"];
const base: Competition = {
  ...demo[0],
  format: "wheel",
  players,
  prizes: ["Skin", "Pase"],
  awards: [],
  results: {},
};
const random = () => crypto.getRandomValues(new Uint32Array(1))[0];
test("Solo se ofrecen equipos iguales de dos o más integrantes", () => {
  assert.deepEqual(teamCounts(12), [2, 3, 4, 6]);
  assert.deepEqual(teamCounts(7), []);
  for (let n = 2; n <= 50; n++) {
    for (let teams = 2; teams <= n; teams++) {
      assert.equal(
        teamCounts(n).includes(teams),
        n % teams === 0 && n / teams >= 2,
      );
    }
  }
});
test("Las animaciones respetan al ganador y los boletos hasta con 50 personas", () => {
  for (const count of [1, 2, 7, 50]) {
    const pool = Array.from({ length: count }, (_, i) => ({
      name: "P" + i,
      weight: (i % 10) + 1,
    }));
    const outcome = {
      pool,
      key: "prueba",
      winner: pool[count - 1].name,
      place: 0,
      prize: "Pase",
    };
    assert.deepEqual(spinSequence(outcome, "first"), [outcome]);
    const three = spinSequence(outcome, "third");
    assert.equal(three.length, 3);
    assert.equal(three[2], outcome);
    assert.ok(three.every((step) => step.pool === pool));
    const spins = spinSequence(outcome, "last");
    assert.equal(spins.length, count - 1);
    assert.equal(new Set(spins.map((s) => s.winner)).size, count - 1);
    spins.forEach((s, i) => {
      assert.equal(s.pool.length, count - i);
      assert.notEqual(s.winner, outcome.winner);
      assert.ok(s.pool.some((p) => p.name === s.winner));
    });
    const paths = racePaths(outcome);
    assert.deepEqual(paths, racePaths(outcome));
    paths.forEach((path, i) => {
      assert.equal(position(path, 0), 0);
      assert.equal(position(path, 1) === 1, i === count - 1);
      for (let j = 1; j <= 100; j++)
        assert.ok(position(path, j / 100) >= position(path, (j - 1) / 100));
    });
  }
});

test("La ruleta frena sobre quien ya ganó, con cualquier peso", () => {
  const pool = players.map((name, i) => ({ name, weight: i + 1 }));
  const parts = slices(pool);
  assert.equal(Math.round(parts.at(-1)!.to), 360);
  for (const part of parts)
    for (const luck of [0, 0.5, 1]) {
      const rotation = spinTo(part, 6, luck);
      // Lo que queda bajo la aguja al detenerse.
      const under = (360 - (rotation % 360)) % 360;
      assert.ok(under > part.from && under < part.to, part.name);
    }
});
test("El giro solo pierde velocidad y cada clavo suena una vez", () => {
  const speeds = Array.from(
    { length: 50 },
    (_, i) => travel((i + 1) / 50) - travel(i / 50),
  );
  assert.ok(speeds.every((v, i) => v > 0 && (!i || v < speeds[i - 1])));
  const parts = slices(players.map((name) => ({ name, weight: 1 })));
  const marks = pegs(parts);
  const times = crossings(marks, spinTo(parts[2], 5, 0.5));
  assert.ok(times.every((t, i) => t > 0 && t < 1 && (!i || t >= times[i - 1])));
  assert.ok(times.length >= marks.length * 4);
});
test("La eliminación se alarga al final y no se eterniza con 50", () => {
  const times = eliminationTimes(49);
  assert.equal(times.length, 49);
  assert.ok(times.at(-1)! < 12000);
  assert.ok(times.at(-1)! - times.at(-2)! > times[1] - times[0]);
});
test("La animación recibe el resultado guardado, no lo decide", () => {
  const one = draw(base, random).event;
  const two = draw(one, random).event;
  const queue = steps(base, two);
  assert.deepEqual(
    queue.map((s) => s.outcome.winner),
    two.awards.map((a) => a.name),
  );
  // El segundo sorteo ya no incluye a quien ganó el primero.
  assert.ok(!queue[1].outcome.pool.some((x) => x.name === one.awards[0].name));
  assert.deepEqual(steps(two, two), []);
});
test("Repetir un premio guarda el motivo y deja fuera a quien salió", async () => {
  const one = draw(base, random).event;
  await new Promise((done) => setTimeout(done, 2));
  const again = redraw(one, 0, "No se presentó", random).event;
  assert.equal(again.voided?.[0].reason, "No se presentó");
  assert.notEqual(again.awards[0].name, one.awards[0].name);
  const [step] = steps(one, again);
  assert.equal(step.outcome.winner, again.awards[0].name);
  assert.ok(!step.outcome.pool.some((x) => x.name === one.awards[0].name));
});
test("Los boletos extra se ven como probabilidad", () => {
  const e: Competition = {
    ...base,
    raffle: { mode: "wheel", exclude: "event", weights: { Kuro: 3 } },
  };
  const pool = entries(e);
  assert.equal(chance(pool, "Kuro"), 3 / 8);
  assert.equal(chance(pool, "Neko"), 1 / 8);
});
test("Los equipos quedan parejos en tamaño y nivel", async () => {
  const strength = { Akira: 9, Kuro: 8, Neko: 2, Blaze: 1, Yuki: 5, Zen: 5 };
  const pick = await source("semilla", "aporte", 1, 420);
  const teams = balance(players, strength, 2, pick);
  assert.deepEqual(
    teams.map((t) => t.length),
    [3, 3],
  );
  const total = (t: string[]) =>
    t.reduce((sum, n) => sum + strength[n as keyof typeof strength], 0);
  assert.ok(Math.abs(total(teams[0]) - total(teams[1])) <= 2);
  assert.deepEqual([...teams.flat()].sort(), [...players].sort());
});
test("Cualquiera puede comprobar un sorteo y detectar un cambio", async () => {
  const seed = "a".repeat(64);
  const nonce = "aporte-del-navegador";
  const pool = players.map((name) => ({ name, weight: 1 }));
  const { event } = draw(base, await source(seed, nonce, 1, 8));
  const { name, prize } = event.awards[0];
  const body: DrawEntry["body"] = {
    kind: "draw",
    mode: "wheel",
    entries: pool,
    winners: [{ name, prize }],
    turn: 1,
    commitment: await fingerprint(seed),
    seed,
  };
  const seal = async (body: DrawEntry["body"]): Promise<DrawEntry> => ({
    seq: 1,
    nonce,
    at: 1000,
    previous: "",
    body,
    hash: await fingerprint(
      ["", 1, nonce, 1000, JSON.stringify(body)].join("|"),
    ),
  });
  const entry = await seal(body);
  assert.equal(await verify(entry, [entry]), true);
  const other = players.find((n) => n !== name)!;
  const forged = { ...body, winners: [{ name: other, prize }] };
  // Cambiar el ganador rompe la huella, y rehacerla tampoco alcanza.
  assert.equal(await verify({ ...entry, body: forged }, [entry]), false);
  const resealed = await seal(forged);
  assert.equal(await verify(resealed, [resealed]), false);
});
