import { useState } from "react";
import type { Format } from "./model";
export function Places({
  format,
  count,
  initial = [],
  locked = false,
  split = false,
  onPlaces,
}: {
  format: Format;
  count: number;
  initial?: string[];
  locked?: boolean;
  /** Reparto en equipos: cada lugar es el nombre de un equipo. */
  split?: boolean;
  onPlaces?: (n: number) => void;
}) {
  const [requested, choose] = useState(initial.length || 1);
  const wheel = format === "wheel";
  const min = split ? 2 : 1;
  const max = Math.max(
    min,
    Math.min(count || 50, format === "league" || wheel ? 50 : 3),
  );
  const places = Math.max(min, Math.min(max, requested));
  const [prizes, set] = useState<string[]>(initial);
  return (
    <section className="places">
      <h2>
        {split ? "Equipos" : wheel ? "Ganadores y premios" : "Podio y premios"}
      </h2>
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
          {Array.from({ length: max - min + 1 }, (_, i) => (
            <option key={i}>{i + min}</option>
          ))}
        </select>
      </label>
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
