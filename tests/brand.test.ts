import { test } from "node:test";
import assert from "node:assert/strict";
import { crest, crestSvg, dyes, hasLogo } from "../src/brand/crest";

const names = Array.from({ length: 400 }, (_, i) => "Clan " + i);

test("El mismo nombre da siempre el mismo emblema", () => {
  const first = crestSvg("Lobos de la noche");
  assert.equal(crestSvg("Lobos de la noche"), first);
  // Mayúsculas y espacios de más no cambian al clan.
  assert.equal(crestSvg("  LOBOS de la  noche "), first);
  assert.notEqual(crestSvg("Oni"), first);
});
test("Clanes distintos se distinguen a simple vista", () => {
  assert.equal(new Set(names.map((n) => crest(n).body)).size, names.length);
  assert.equal(new Set(names.map((n) => crest(n).dye.name)).size, dyes.length);
});
test("El dibujo del emblema es SVG sin valores rotos", () => {
  for (const name of [...names, "", "ñandú 龍 🐺", '"><script>'])
    assert.doesNotMatch(crestSvg(name), /NaN|undefined|Infinity|script/);
});
test("El emblema dibujado solo cede ante un logo elegido", () => {
  assert.equal(hasLogo("kiba"), false);
  assert.equal(hasLogo(undefined), false);
  assert.equal(hasLogo("avatars/tiger"), true);
});
