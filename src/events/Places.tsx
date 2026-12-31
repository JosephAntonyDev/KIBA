import { useState } from "react";
import type { Format } from "./model";
import { teamCounts, type Raffle } from "../raffle/application";
export function Places({
  format,
  count,
  initial = [],
  locked = false,
  split = false,
  method = "balanced",
  onPlaces,
}: {
  format: Format;
  count: number;
  initial?: string[];
  locked?: boolean;
  /** Reparto en equipos: cada lugar es el nombre de un equipo. */
  split?: boolean;
  method?: Raffle["teamMethod"];
  onPlaces?: (n: number) => void;
}) {
  const [requested, choose] = useState(initial.length || 1);
  const wheel = format === "wheel";
  const min = split ? 2 : 1;
  const max = Math.max(
    min,
    Math.min(count || 50, format === "league" || wheel ? 50 : 3),
  );
  const choices = split
    ? teamCounts(count)
    : Array.from({ length: max }, (_, i) => i + 1);
  const places = split
    ? choices.includes(requested)
      ? requested
      : (choices[0] ?? 0)
    : Math.max(min, Math.min(max, requested));
  const [prizes, set] = useState<string[]>(initial);
  return (
    <section className={split ? "places teamPlaces" : "places"}>
      <h2>
        {split ? "Equipos" : wheel ? "Ganadores y premios" : "Podio y premios"}
      </h2>
      {split && (
        <fieldset className="modes teamMethods">
          <legend>Cómo repartir a los jugadores</legend>
          <label>
            <input
              type="radio"
              name="teamMethod"
              value="random"
              defaultChecked={method === "random"}
            />
            <strong>Aleatorio</strong>
            <small>Mezcla a todos sin usar el historial.</small>
          </label>
          <label>
            <input
              type="radio"
              name="teamMethod"
              value="balanced"
              defaultChecked={method === "balanced"}
            />
            <strong>Equilibrado</strong>
            <small>Equilibra los equipos según sus victorias.</small>
          </label>
        </fieldset>
      )}
      {split && !places ? (
        <p role="status">
          {count < 4
            ? "Agrega al menos 4 jugadores para formar dos equipos de 2."
            : "Con " +
              count +
              " jugadores no hay un reparto exacto. Agrega o quita uno para formar equipos iguales."}
        </p>
      ) : (
        <label>
          {split
            ? "Cuántos equipos"
            : wheel
              ? "Cuántos ganadores"
              : "Lugares a reconocer"}
          <select
            disabled={locked}
            value={places}
            onChange={(e) => {
              choose(Number(e.target.value));
              onPlaces?.(Number(e.target.value));
            }}
          >
            {choices.map((n) => (
              <option key={n} value={n}>
                {split ? n + " equipos de " + count / n + " jugadores" : n}
              </option>
            ))}
          </select>
        </label>
      )}
      {!split && (
        <small>Puedes dejar los premios en blanco o repetirlos.</small>
      )}
      {Array.from({ length: places }, (_, i) => (
        <label key={split + "-" + i}>
          {split
            ? "Equipo " + (i + 1)
            : wheel
              ? "Sorteo " + (i + 1)
              : i + 1 + ".º lugar"}
          <input
            name="prize"
            maxLength={split ? 28 : 80}
            required={split}
            placeholder={split ? "Nombre del equipo" : "Opcional"}
            value={prizes[i] ?? (split ? "Equipo " + (i + 1) : "")}
            onChange={(e) => {
              const next = Array.from(
                { length: Math.max(places, prizes.length) },
                (_, j) => prizes[j] ?? (split ? "Equipo " + (j + 1) : ""),
              );
              next[i] = e.target.value;
              set(next);
            }}
          />
        </label>
      ))}
      {!split && places > 1 && prizes[0] && (
        <button
          type="button"
          onClick={() => set(Array(places).fill(prizes[0]))}
        >
          Repetir el primer premio
        </button>
      )}
    </section>
  );
}
