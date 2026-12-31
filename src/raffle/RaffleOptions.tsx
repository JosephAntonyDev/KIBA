import { useState } from "react";
import { modes, type Mode, type Raffle } from "./application";
import type { Options } from "../events/repository";
import { scenes } from "./stages";

/** Miniatura de cada modo, con las mismas piezas que su animación. */
function Sketch({ mode }: { mode: Mode }) {
  return (
    <svg className="sketch" viewBox="0 0 64 44" aria-hidden="true">
      {mode === "wheel" ? (
        <>
          <circle cx="32" cy="25" r="17" />
          <path className="cut" d="M32 8V42M17 16L47 34M47 16L17 34" />
          <path className="tip" d="M27 2H37L32 13Z" />
        </>
      ) : mode === "race" ? (
        <>
          <path d="M3 14H34L22 20H3ZM8 25H28L15 32H8Z" />
          <path
            className="tip"
            d="M17 38Q37 31 34 5L46 15L61 6L58 29Q47 44 17 38Z"
          />
          <path className="cut" d="M41 21L46 26M54 21L50 26" />
        </>
      ) : mode === "elimination" ? (
        <>
          <path d="M4 6H20V22H4ZM24 6H40V22H24Z" />
          <path className="tip" d="M44 6H60V22H44Z" />
          <path
            className="faded"
            d="M10 29L25 24L30 39L15 44ZM38 27L53 33L47 44H34Z"
          />
        </>
      ) : (
        <>
          <path d="M4 4H28V12H4ZM4 16H28V24H4ZM4 28H28V36H4Z" />
          <path
            className="tip"
            d="M36 4H60V12H36ZM36 16H60V24H36ZM36 28H60V36H36Z"
          />
        </>
      )}
    </svg>
  );
}
export function ModePicker({
  mode,
  pick,
}: {
  mode: Mode;
  pick: (mode: Mode) => void;
}) {
  return (
    <fieldset className="modes">
      <legend>Cómo se sortea</legend>
      {(Object.keys(modes) as Mode[]).map((key) => (
        <label key={key}>
          <input
            type="radio"
            name="mode"
            value={key}
            checked={mode === key}
            onChange={() => pick(key)}
          />
          <Sketch mode={key} />
          <strong>{modes[key].name}</strong>
          <small>{scenes[key].hint}</small>
        </label>
      ))}
    </fieldset>
  );
}
/** Exclusión de ganadores y boletos. No aplica cuando se reparte a todos. */
export function RaffleOptions({
  initial,
  players,
  clan,
}: {
  initial?: Raffle;
  players: string[];
  clan?: string;
}) {
  const [weights, set] = useState<Record<string, number>>(
    initial?.weights ?? {},
  );
  const total = players.reduce((sum, n) => sum + (weights[n] ?? 1), 0);
  return (
    <>
      <label>
        Quién puede ganar
        <select name="exclude" defaultValue={initial?.exclude ?? "event"}>
          <option value="event">Cada persona gana una sola vez</option>
          {(clan || initial?.exclude === "clan") && (
            <option value="clan">
              Tampoco entra quien ya ganó en otro sorteo del clan
            </option>
          )}
          <option value="none">Una persona puede ganar varias veces</option>
        </select>
      </label>
      <details className="weights">
        <summary>Dar más boletos a alguien</summary>
        <p>
          Cada persona tiene un boleto. Puedes subirlo hasta 10. Todos verán
          cuántos tiene cada quien y su probabilidad.
        </p>
        <input
          type="hidden"
          name="weights"
          value={JSON.stringify(
            Object.fromEntries(
              players
                .filter((n) => (weights[n] ?? 1) > 1)
                .map((n) => [n, weights[n]]),
            ),
          )}
        />
        {players.length ? (
          <ul>
            {players.map((name) => (
              <li key={name}>
                <span>{name}</span>
                <small>
                  {(((weights[name] ?? 1) / total) * 100).toFixed(1)} %
                </small>
                <select
                  aria-label={"Boletos de " + name}
                  value={weights[name] ?? 1}
                  onChange={(e) =>
                    set({ ...weights, [name]: Number(e.target.value) })
                  }
                >
                  {Array.from({ length: 10 }, (_, i) => (
                    <option key={i}>{i + 1}</option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        ) : (
          <p>Primero agrega participantes.</p>
        )}
      </details>
    </>
  );
}
export function readOptions(data: FormData, mode: Mode): Options {
  if (mode === "teams")
    return {
      mode,
      exclude: "none",
      teamMethod: data.get("teamMethod") === "random" ? "random" : "balanced",
    };
  const exclude = data.get("exclude");
  const weights = JSON.parse(String(data.get("weights") || "{}"));
  return {
    mode,
    ...(mode === "wheel" && { rule: data.get("rule") as Raffle["rule"] }),
    ...(mode === "race" && {
      spirit: data.get("spirit") as Raffle["spirit"],
      palette: data.get("palette") as Raffle["palette"],
    }),
    exclude: exclude === "clan" || exclude === "none" ? exclude : "event",
    ...(modes[mode].kind === "pick" &&
      Object.keys(weights).length > 0 && { weights }),
  };
}
