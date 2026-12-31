import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { slices } from "../src/raffle/motion";
import { Sector } from "../src/raffle/stages/wheelArt";

function render(weights: number[]) {
  const parts = slices(
    weights.map((weight, i) => ({
      weight,
      name: i === 0 ? "Shingami" : "Jugador " + i,
    })),
  );
  return parts.map((part, index) =>
    renderToStaticMarkup(
      createElement(Sector, {
        part,
        index,
        count: parts.length,
        design: "forge",
      }),
    ),
  );
}
test("La ruleta usa nombres horizontales, radiales o solo color según el espacio", () => {
  const small = render([1, 1, 1, 1]);
  assert.ok(small.every((s) => s.includes("upright")));
  assert.match(small[0], />Shingami<\/text>/);
  const medium = render(Array(12).fill(1));
  assert.ok(medium.every((s) => s.includes("<text") && !s.includes("upright")));
  const large = render(Array(50).fill(1));
  assert.ok(large.every((s) => !s.includes("<text") && s.includes("<title")));
});
test("Con boletos desiguales, cada sección se adapta a su propio ángulo", () => {
  const mixed = render([1, 10, 10, 10, 10]);
  assert.ok(!mixed[0].includes("<text"));
  assert.ok(mixed[1].includes("upright"));
  for (let n = 1; n <= 50; n++) {
    const sections = render(Array.from({ length: n }, (_, i) => (i % 10) + 1));
    assert.ok(sections.every((s) => !/NaN|Infinity/.test(s)));
  }
});
