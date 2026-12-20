import { test } from "node:test";
import assert from "node:assert/strict";
import { examples, exampleFor } from "../src/landing/examples";
import { tournament } from "../src/tournament/application";
import { eligible } from "../src/raffle/application";
test("La portada ofrece ejemplos sin acceso de edición ni datos privados", () => {
  assert.equal(exampleFor("privado"), undefined);
  assert.deepEqual(
    examples.map((e) => e.format),
    ["cup", "mixed", "wheel"],
  );
  for (const e of examples) {
    assert.equal(e.owned, false);
    assert.equal(e.clanId, undefined);
    assert.equal(exampleFor(e.id), e);
    if (e.format === "wheel") {
      assert.equal(eligible(e).length, e.players.length - e.awards.length);
    } else {
      const { league, rounds } = tournament(e);
      const games = league?.games ?? rounds.flatMap((r) => r.games);
      assert.ok(games.some((g) => g.winner));
      assert.ok(games.some((g) => !g.winner));
      assert.ok(
        games.every((g) => !g.winner || g.a === g.winner || g.b === g.winner),
      );
    }
  }
});
