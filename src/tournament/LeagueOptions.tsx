import { useState } from "react";
import { Clock3 } from "lucide-react";
import { duration, opponentCount, type Plan } from "./schedule";
import "./league.css";
export function LeagueOptions({
  count,
  initial,
  qualified,
  places,
}: {
  count: number;
  initial?: Plan;
  qualified: number;
  places: number;
}) {
  const [requested, set] = useState(initial?.opponents ?? 2);
  const [points, goal] = useState(initial?.target ?? 0);
  const [minutes, time] = useState(String(initial?.minutes ?? 10));
  if (count < 2)
    return <small>Agrega participantes para configurar los duelos.</small>;
  const opponents = opponentCount(count, requested);
  const games = (count * opponents) / 2;
  const extra = qualified
    ? qualified - 1 + Number(qualified >= 4 && places >= 3)
    : 0;
  return (
    <section className="leagueOptions">
      <h2>Calendario de liga</h2>
      <div className="pair">
        <label>
          Rivales por jugador
          <select
            name="opponents"
            value={requested === 0 || opponents === count - 1 ? 0 : opponents}
            onChange={(ev) => set(+ev.target.value)}
          >
            {Array.from({ length: count - 2 }, (_, i) => i + 1)
              .filter((n) => count % 2 === 0 || n % 2 === 0)
              .map((n) => (
                <option key={n}>{n}</option>
              ))}
            <option value="0">Todos contra todos ({count - 1})</option>
          </select>
        </label>
        <label>
          Meta de puntos
          <select
            name="target"
            value={Math.min(points, opponents * 3)}
            onChange={(ev) => goal(+ev.target.value)}
          >
            <option value="0">Mayor puntaje final</option>
            {Array.from({ length: opponents }, (_, i) => (
              <option key={i} value={3 * (i + 1)}>
                Primero en llegar a {3 * (i + 1)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Minutos por duelo
          <input
            name="minutes"
            type="number"
            min="1"
            max="180"
            required
            value={minutes}
            onChange={(ev) => time(ev.target.value)}
          />
        </label>
      </div>
      <small>
        3 puntos por victoria.{" "}
        {points
          ? "El primer jugador registrado con la meta cumplida asegura el primer lugar de liga. Se juegan todos los duelos. Si nadie llega, gana quien sume más puntos. "
          : ""}
        En empate decide el orden de inscripción.
        {qualified > 0 && " El campeón se decide en las eliminatorias."}
      </small>
      <output>
        <Clock3 />{" "}
        {extra > 0 &&
          games + " de liga y " + extra + " de eliminatorias. En total, "}
        {games + extra} {games + extra === 1 ? "duelo" : "duelos"}
        {+minutes > 0 &&
          ", unas " +
            duration((games + extra) * Number(minutes)) +
            " si se juegan uno tras otro"}
      </output>
    </section>
  );
}
