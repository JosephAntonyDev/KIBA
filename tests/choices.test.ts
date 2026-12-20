import { coverGroups } from "../src/shared/artwork";
import { portraitGroups, logoGroups } from "../src/shared/artwork";
import { test } from "node:test";
import assert from "node:assert/strict";
import { games, searchGames } from "../src/games/library";
import { draw } from "../src/raffle/application";
import { demo } from "../src/events/demo";
import { parseNames, validNames } from "../src/community/account";
import { playoff } from "../src/tournament/domain";
import { tournament } from "../src/tournament/application";
import { portraits, logos, covers } from "../src/shared/artwork";
import { coverUrl } from "../src/events/manage";
import { existsSync } from "node:fs";
test("Catálogo con portadas locales, alias y búsqueda sin acentos", () => {
  for (const game of games) {
    assert.ok(game.image.startsWith("/games/"));
    assert.ok(existsSync("public" + game.image.split("?")[0]));
  }
  assert.equal(searchGames("MLBB")[0].id, "mlbb");
  assert.equal(searchGames("rainbow six")[0].id, "r6");
  assert.equal(searchGames("accion")[0].id, "brawl");
});
test("Avatares, logos y fondos locales separados de los juegos", () => {
  for (const key of Object.keys({ ...portraits, ...logos, ...covers })) {
    const path = coverUrl(key);
    assert.ok(!path.startsWith("/games/") && existsSync("public" + path), path);
  }
});
test("Nombres por línea y comas, sin duplicados", () => {
  const roster = parseNames("A, B\n C\n");
  assert.deepEqual(roster, ["A", "B", "C"]);
  assert.ok(validNames(roster));
  assert.equal(validNames([...roster, "b"]), false);
});
test("Con uno o dos lugares la copa termina sin jugar bronce", () => {
  const results = { "k4-0": "A", "k4-2": "D", "k2-0": "D" };
  for (const places of [1, 2]) {
    const bracket = playoff(["A", "B", "C", "D"], results, places);
    assert.deepEqual(bracket.podium, ["D", "A"].slice(0, places));
    assert.equal(bracket.rounds.at(-1)?.games.length, 1);
  }
});
test("La liga admite más de tres lugares y la fase mixta permite solo dos", () => {
  const players = ["A", "B", "C", "D"];
  const results = {
    "l0-1": "A",
    "l0-2": "A",
    "l0-3": "A",
    "l1-2": "B",
    "l1-3": "B",
    "l2-3": "C",
  };
  const e = { ...demo[3], players, results, qualifiers: 2 };
  assert.deepEqual(
    tournament({ ...e, format: "league", prizes: ["", "", "", ""] }).podium,
    players,
  );
  assert.deepEqual(
    tournament({ ...e, prizes: ["", ""], results: { ...results, "k2-0": "B" } })
      .podium,
    ["B", "A"],
  );
});
test("Cincuenta giros, sin premios obligatorios ni ganadores repetidos", () => {
  const players = Array.from({ length: 50 }, (_, i) => "Jugador " + i);
  let e = { ...demo[2], players, prizes: players.map(() => "") };
  for (let i = 0; i < 50; i++) e = draw(e, () => 47).event;
  assert.equal(new Set(e.awards.map((a) => a.name)).size, 50);
  assert.throws(() => draw(e, () => 0));
});
test("Los personajes disponibles para el perfil también se pueden elegir como logo", () => {
  for (const game of [
    "Mobile Legends",
    "Brawl Stars",
    "League of Legends",
    "Valorant",
  ] as const) {
    const group = portraitGroups[game];
    assert.deepEqual(group, logoGroups[game]);
    assert.ok(Object.keys(group).length >= 8);
  }
  for (const name of ["Nolan", "Alpha", "Sun"]) {
    assert.ok(Object.values(portraitGroups["Mobile Legends"]).includes(name));
    assert.ok(Object.values(covers).includes(name));
  }
});
test("Cada categoría de portadas completa páginas de cuatro tarjetas", () => {
  for (const [name, group] of Object.entries(coverGroups)) {
    assert.ok(Object.keys(group).length > 0);
    assert.equal(Object.keys(group).length % 4, 0, name);
  }
});
