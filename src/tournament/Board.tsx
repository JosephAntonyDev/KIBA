import { Bracket } from "./Bracket";
import { useState } from "react";
import { Check, Undo2 } from "lucide-react";
import type { Editor } from "../events/model";
import { tournament, record } from "./application";
import type { Game } from "./domain";
export function Board({ event: e, save }: Editor) {
  const { league, rounds, podium } = tournament(e);
  const [showAll, toggle] = useState(false);
  const [limit, setLimit] = useState(24);
  const gamesToShow = league?.games.filter((g) => showAll || !g.winner) ?? [];
  function match(g: Game) {
    return (
      <div className="match" key={g.id}>
        {g.id === "bronze" && <small>Tercer lugar</small>}
        {[g.a, g.b].map((n) => (
          <button
            key={n}
            disabled={!!g.winner}
            className={g.winner === n ? "winner" : ""}
            onClick={() => save(record(e, g.id, n))}
          >
            {n}
            {g.winner === n && <Check />}
          </button>
        ))}
      </div>
    );
  }
  const last = Object.keys(e.results).at(-1);
  return (
    <>
      <div className="toolbar">
        <p>
          {podium.length
            ? "Resultados finales"
            : "Selecciona al ganador de cada duelo para avanzar."}
        </p>
        {last && (
          <button
            onClick={() => {
              const results = { ...e.results };
              delete results[last];
              save({ ...e, results, awards: [] });
            }}
          >
            <Undo2 />
            Deshacer último resultado
          </button>
        )}
      </div>
      {podium.length > 0 && (
        <div className="panel">
          <h2>Podio</h2>
          {podium.map((n, i) => (
            <h3 key={n}>
              {i + 1}º · {n}
            </h3>
          ))}
        </div>
      )}
      {league && (
        <details open={!league.done || !rounds.length} className="panel">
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
                  <td>{i + 1}</td>
                  <td>{r.name}</td>
                  <td>{r.played}</td>
                  <td>{r.wins}</td>
                  <td>{r.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            onClick={() => {
              toggle(!showAll);
              setLimit(24);
            }}
          >
            {showAll ? "Solo pendientes" : "Todos los duelos"}
          </button>
          <div className="duels">{gamesToShow.slice(0, limit).map(match)}</div>
          {gamesToShow.length > limit && (
            <button onClick={() => setLimit(limit + 24)}>
              Mostrar más duelos ({gamesToShow.length - limit} restantes)
            </button>
          )}
        </details>
      )}
      <Bracket
        key={rounds.length}
        players={
          league
            ? league.rows.slice(0, e.qualifiers).map((r) => r.name)
            : e.players
        }
        rounds={rounds}
        match={match}
      />{" "}
      <div className="panel">
        <h3>Premios</h3>
        {e.prizes.map((prize, i) => (
          <p key={i}>
            {i + 1}º · {prize || "Sin premio"} {podium[i] && " · " + podium[i]}
          </p>
        ))}
      </div>
    </>
  );
}
