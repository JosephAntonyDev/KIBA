import { test } from "node:test";
import assert from "node:assert/strict";
import { posterFormat, posterItems } from "../src/events/poster";
import { demo } from "../src/events/demo";
import { record, tournament } from "../src/tournament/application";
import type { Competition } from "../src/events/model";

test("La imagen distingue los sorteos antiguos y las carreras", () => {
  const e = demo[2];
  assert.equal(posterFormat(e), "Sorteo: Ruleta");
  assert.equal(
    posterFormat({ ...e, raffle: { mode: "race", exclude: "event" } }),
    "Sorteo: Carrera de espíritus",
  );
});
test("El podio excluye pases libres y solo suma puntos en liga", () => {
  for (const format of ["cup", "league", "mixed"] as const) {
    let e: Competition = {
      ...demo[0],
      format,
      players: ["A", "B", "C", "D", "E"],
      prizes: ["Oro"],
      qualifiers: 4,
    };
    for (let i = 0; i < 20 && !e.awards.length; i++) {
      const t = tournament(e);
      const g =
        t.league?.games.find((g) => !g.winner) ??
        t.rounds.at(-1)!.games.find((g) => !g.winner)!;
      e = record(e, g.id, g.a === "A" || g.b === "A" ? "A" : g.a);
    }
    assert.equal(
      posterItems(e)[0].score,
      {
        cup: "2 de 2 duelos ganados",
        league: "12 pts · 4 de 4 duelos ganados",
        mixed: "12 pts en liga · 6 de 6 duelos ganados",
      }[format],
    );
  }
});
