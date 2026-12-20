import { useState } from "react";
import type { Format } from "./model";
export function Places({
  format,
  count,
  initial = [],
  locked = false,
  onPlaces,
}: {
  format: Format;
  count: number;
  initial?: string[];
  locked?: boolean;
  onPlaces?: (n: number) => void;
}) {
  const [requested, choose] = useState(initial.length || 1);
  const wheel = format === "wheel";
  const max = Math.min(count || 50, format === "league" || wheel ? 50 : 3);
  const places = Math.min(max, requested);
  const [prizes, set] = useState<string[]>(initial);
  return (
    <section className="places">
      <h3>{wheel ? "Ganadores y premios" : "Podio y premios"}</h3>
      <label>
        {wheel ? "Ganadores" : "Lugares a reconocer"}
        <select
          disabled={locked}
          value={places}
          onChange={(e) => {
            choose(Number(e.target.value));
            onPlaces?.(Number(e.target.value));
          }}
        >
          {Array.from({ length: max }, (_, i) => (
            <option key={i}>{i + 1}</option>
          ))}
        </select>
      </label>
      <small>
        {wheel ? "Cada giro elige a una persona distinta. " : ""}Puedes dejar
        los premios en blanco o repetirlos.
      </small>
      {Array.from({ length: places }, (_, i) => (
        <label key={i}>
          {wheel ? "Giro " + (i + 1) : i + 1 + "º lugar"}
          <input
            name="prize"
            maxLength={80}
            placeholder="Premio opcional"
            value={prizes[i] ?? ""}
            onChange={(e) => {
              const next = prizes.slice();
              next[i] = e.target.value;
              set(next);
            }}
          />
        </label>
      ))}
      {places > 1 && prizes[0] && (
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
