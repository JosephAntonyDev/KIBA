import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import type { Game, standings } from "./domain";
import type { Competition } from "../events/model";
import { duration } from "./schedule";
import "./league.css";

type Props = {
  league: ReturnType<typeof standings>;
  event: Competition;
  match: (game: Game) => ReactNode;
};
export function Fixtures({ league, event: e, match }: Props) {
  const { days, games, leader, done } = league;
  const [selected, setSelected] = useState<number>();
  const active = done
    ? days.length - 1
    : days.findIndex((day) => day.some((g) => !g.winner));
  const select = (day?: number) =>
    setSelected(day === active ? undefined : day);
  const index = selected !== undefined && days[selected] ? selected : active;
  const day = days[index];
  const idle = e.players.filter(
    (name) => !day.some((g) => g.a === name || g.b === name),
  );
  const played = games.filter((g) => g.winner).length;
  const target = e.plan?.target;
  return (
    <section className="panel fixtures">
      <div className="spread">
        <h3>{done ? "Liga completada" : "Duelos de liga"}</h3>
        <b>
          {played} de {games.length}
        </b>
      </div>
      <progress aria-label="Duelos jugados" value={played} max={games.length} />
      <small>
        Cada victoria vale 3 puntos.{" "}
        {target
          ? "La meta es llegar a " + target + "."
          : "Gana quien sume más."}
        {e.format === "mixed" && " Pasan " + e.qualifiers + "."}
        {!done &&
          e.plan &&
          " Faltan unas " +
            duration((games.length - played) * e.plan.minutes) +
            " si se juegan uno tras otro."}
      </small>
      {leader && (
        <strong className="secured">
          <Trophy /> {leader} aseguró el primer lugar de liga con {target} pts.
        </strong>
      )}
      <div className="dayNav">
        <button
          aria-label="Jornada anterior"
          disabled={!index}
          onClick={() => select(index - 1)}
        >
          <ChevronLeft />
        </button>
        <select
          aria-label="Jornada"
          value={index}
          onChange={(ev) => select(+ev.target.value)}
        >
          {days.map((list, i) => (
            <option key={i} value={i}>
              Jornada {i + 1}
              {list.every((g) => g.winner) ? ", completa" : ""}
            </option>
          ))}
        </select>
        <button
          aria-label="Jornada siguiente"
          disabled={index === days.length - 1}
          onClick={() => select(index + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      {idle.length > 0 && (
        <small>
          {idle.length === 1 ? "Descansa " : "Descansan "}
          {idle.join(", ")}
        </small>
      )}
      {index !== active && !done && (
        <button onClick={() => select(undefined)}>
          Ir a jornada {active + 1}
        </button>
      )}
      <div className="fixtureList">
        {day.map((g, i) => (
          <div key={g.id}>
            <small>
              Duelo {i + 1}, {g.winner ? "finalizado" : "pendiente"}
            </small>
            {match(g)}
          </div>
        ))}
      </div>
    </section>
  );
}
