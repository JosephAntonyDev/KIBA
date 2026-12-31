import { HeroDuel, HeroPlayer, HeroInfo } from "./heroes/Duel";
import { Results } from "../shared/Results";
import { sound } from "../shared/audio";
import { Bracket } from "./Bracket";
import { Fixtures } from "./Fixtures";
import { Check, Undo2 } from "lucide-react";
import type { Editor } from "../events/model";
import { tournament } from "./application";
import type { Game } from "./domain";
export function Board({
  event: e,
  save,
  audible,
}: Pick<Editor, "event"> & {
  save?: Editor["save"];
  audible: boolean;
}) {
  const { league, rounds, podium } = tournament(e);
  function match(g: Game) {
    const picks = e.heroDuels?.[g.id]?.picks;
    const controls = (
      <div className="match" key={g.id}>
        {g.id === "bronze" && <small>Tercer lugar</small>}
        {[g.a, g.b].map((n, i) => (
          <button
            key={n}
            disabled={!save || !!g.winner || (!!e.heroBans && !picks)}
            className={g.winner === n ? "winner" : ""}
            onClick={async () => {
              if (!save) return;
              if (audible) sound("prepare");
              const next = await save({
                kind: "results",
                matchId: g.id,
                winner: n,
              });
              if (next) {
                if (audible) sound(next.awards.length ? "win" : "pick");
                if (next.awards.length) window.scrollTo(0, 0);
              }
            }}
          >
            {picks ? <HeroPlayer name={n} id={picks[i]} /> : n}
            {g.winner === n && <Check />}
          </button>
        ))}
      </div>
    );
    return e.heroBans ? (
      <HeroDuel key={g.id} event={e} game={g} save={save}>
        {controls}
      </HeroDuel>
    ) : (
      controls
    );
  }
  const last = Object.keys(e.results).at(-1);
  return (
    <>
      {e.heroBans && <HeroInfo event={e} owner={!!save} />}
      <div className="toolbar boardTools">
        <p>
          {podium.length
            ? "Resultados finales"
            : e.heroBans
              ? save
                ? "Puedes registrar hasta 3 bloqueos por jugador. Si te los pasan por chat, abre el duelo y confirma por cada lado."
                : "Abre tu duelo y confirma hasta 3 bloqueos. Cuando ambos confirmen, se asignarán los héroes."
              : !save
                ? "Sigue los duelos y resultados en vivo."
                : league && !league.done
                  ? "Toca el nombre de quien ganó cada duelo."
                  : "Toca un duelo para elegir al ganador."}
        </p>
        {save && last && (
          <button onClick={() => save({ kind: "undo" })}>
            <Undo2 />
            Deshacer último resultado
          </button>
        )}
      </div>
      {podium.length > 0 && <Results event={e} />}
      {league && (
        <div
          className="leagueLayout"
          style={rounds.length ? { gridTemplateColumns: "1fr" } : undefined}
        >
          {rounds.length ? (
            <details>
              <summary>Duelos de liga</summary>
              <Fixtures event={e} league={league} match={match} />
            </details>
          ) : (
            <Fixtures event={e} league={league} match={match} />
          )}
          <details
            open={!league.done || !rounds.length}
            className="panel standing"
          >
            <summary>Tabla de posiciones</summary>
            <p>
              3 puntos por victoria. En caso de empate prevalece el orden de
              inscripción.
              {e.format === "mixed" &&
                " Clasifican los primeros " + e.qualifiers + "."}
            </p>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Jugador</th>
                  <th>PJ</th>
                  <th>PG</th>
                  <th>Pts</th>
                </tr>
              </thead>
              <tbody>
                {league.rows.map((r, i) => (
                  <tr key={r.name} className={i < e.qualifiers ? "winner" : ""}>
                    <td>
                      <span className="rank">{i + 1}</span>
                    </td>
                    <td>{r.name}</td>
                    <td>{r.played}</td>
                    <td>{r.wins}</td>
                    <td>{r.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      )}
      <Bracket
        heroes={!!e.heroBans}
        readOnly={!save}
        players={
          league
            ? league.rows.slice(0, e.qualifiers).map((r) => r.name)
            : e.players
        }
        rounds={rounds}
        match={match}
      />{" "}
      {!podium.length && <Results event={e} />}
    </>
  );
}
