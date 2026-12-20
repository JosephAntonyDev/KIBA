import { test } from "node:test";
import assert from "node:assert/strict";
import { changePlayer } from "../src/events/changePlayer";
import { demo } from "../src/events/demo";
import { draw } from "../src/raffle/application";
test("El organizador puede añadir y eliminar, el visitante no", () => {
  assert.throws(() => changePlayer(demo[0], { kind: "add" }, "Mia"));
  const next = changePlayer(demo[2], { kind: "add" }, "Mia");
  assert.equal(next.players.length, 25);
  assert.throws(() => changePlayer(next, { kind: "add" }, "mia"));
  assert.deepEqual(
    changePlayer(next, { kind: "remove", name: "Mia" }, "").players,
    demo[2].players,
  );
});
test("Corregir un nombre mantiene el premio y evita otro giro para el ganador", () => {
  const { event } = draw(demo[2], () => 0);
  const updated = changePlayer(
    event,
    { kind: "rename", name: event.players[0] },
    "Luna",
  );
  assert.equal(updated.awards[0].name, "Luna");
  assert.notEqual(draw(updated, () => 0).event.awards[1].name, "Luna");
  assert.throws(() =>
    changePlayer(updated, { kind: "remove", name: "Luna" }, ""),
  );
});
