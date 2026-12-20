import { create } from "../src/events/application";
import { coverUrl } from "../src/events/manage";
import { test } from "node:test";
import assert from "node:assert/strict";
import { demo } from "../src/events/demo";
import { draw } from "../src/raffle/application";
import { editEvent, resetEvent } from "../src/events/manage";
const edit = {
  title: "Copa",
  cover: "dragon",
  game: "Roblox",
  prizes: ["Nuevo", "Dos", "Tres"],
};
test("Un visitante no puede editar ni reiniciar", () => {
  assert.throws(() => editEvent(demo[0], edit));
  assert.throws(() => resetEvent(demo[0]));
});
test("Actualizar un premio mantiene al ganador y reiniciar conserva la lista", () => {
  const { event } = draw(demo[2], () => 0);
  const updated = editEvent(event, edit);
  assert.equal(updated.awards[0].name, event.players[0]);
  assert.equal(updated.awards[0].prize, "Nuevo");
  assert.throws(() => editEvent(updated, { ...edit, prizes: ["Uno"] }));
  assert.deepEqual(resetEvent(updated), { ...demo[2], ...edit });
});
test("Solo se admiten portadas prediseñadas", () => {
  assert.equal(
    create({ ...demo[2], cover: "covers/nolan" }, "nuevo").cover,
    "covers/nolan",
  );
  for (const cover of [
    "data:image/png;base64,123",
    "https://example.org/a.jpg",
    "avatars/tiger",
  ]) {
    assert.throws(() => editEvent(demo[2], { ...edit, cover }));
    assert.equal(create({ ...demo[2], cover }, "nuevo").cover, "gold");
  }
  assert.equal(coverUrl("data:image/png;base64,123"), "/ronin.webp");
});
