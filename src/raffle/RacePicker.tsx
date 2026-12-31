import { useState } from "react";
import { Flag } from "lucide-react";
import type { Raffle } from "./application";
import { RaceStage, Spirit, spirits, palettes } from "./stages/RaceStage";
import { validNames } from "../community/account";
import { Action } from "../shared/Action";
import { pickWeighted } from "./fair";
import type { Outcome } from "./outcome";
import "./wheelPreview.css";

export function RacePicker({
  players,
  initial,
}: {
  players: string[];
  initial?: Raffle;
}) {
  const [spirit, setSpirit] = useState(initial?.spirit ?? "mix");
  const [palette, setPalette] = useState(initial?.palette ?? "aurora");
  const [trial, start] = useState<Outcome>();
  const [finished, finish] = useState(false);
  const valid =
    players.length >= 2 && players.length <= 50 && validNames(players);
  const pool = (valid ? players : ["Akira", "Yuki", "Kuro"]).map((name) => ({
    name,
    weight: 1,
  }));
  const same =
    trial &&
    valid &&
    trial.pool.map((e) => e.name).join("\n") === players.join("\n");
  const running = same && !finished;
  return (
    <div className="wheelSelection">
      <input type="hidden" name="spirit" value={spirit} />
      <input type="hidden" name="palette" value={palette} />
      <strong>Espíritus</strong>
      <div className="spiritChoices">
        {(Object.keys(spirits) as (keyof typeof spirits)[]).map((key, i) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === spirit}
            onClick={() => setSpirit(key)}
          >
            {key === "mix" ? (
              <span
                style={{ display: "flex", alignItems: "center", height: 39 }}
              >
                {[0, 1, 2].map((n) => (
                  <span
                    key={n}
                    style={{
                      width: 18,
                      display: "grid",
                      justifyContent: "center",
                      transform: "scale(.52)",
                    }}
                  >
                    <Spirit index={n} color={palettes[palette].colors[n]} />
                  </span>
                ))}
              </span>
            ) : (
              <Spirit
                kind={key}
                index={1}
                color={palettes[palette].colors[i]}
              />
            )}
            {spirits[key]}
          </button>
        ))}
      </div>
      <strong>Colores</strong>
      <div className="spiritChoices colors">
        {(Object.keys(palettes) as (keyof typeof palettes)[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === palette}
            onClick={() => setPalette(key)}
          >
            <i>
              {palettes[key].colors.map((c) => (
                <b key={c} style={{ background: c }} />
              ))}
            </i>
            {palettes[key].name}
          </button>
        ))}
      </div>
      <strong>Vista previa{!valid ? " · Ejemplo" : ""}</strong>
      <RaceStage
        key={same ? trial.key : "idle"}
        pool={pool}
        prizes={[]}
        spirit={spirit}
        palette={palette}
        audible={false}
        outcome={same ? trial : undefined}
        done={() => finish(true)}
      />
      <small role="status">
        {same && finished
          ? "Ganó la prueba · " + trial.winner
          : !valid
            ? "Agrega de 2 a 50 participantes para probar con tu lista."
            : "La prueba no guarda resultados ni entrega premios."}
      </small>
      <Action
        type="button"
        variant="secondary"
        disabled={!valid || !!running}
        onClick={(e) => {
          const data = new FormData(e.currentTarget.form!);
          const weights = JSON.parse(String(data.get("weights") || "{}"));
          const entries = pool.map((p) => ({
            ...p,
            weight: Object.hasOwn(weights, p.name) ? weights[p.name] : 1,
          }));
          const winner =
            entries[
              pickWeighted(
                entries,
                () => crypto.getRandomValues(new Uint32Array(1))[0],
              )
            ].name;
          finish(false);
          start({
            key: crypto.randomUUID(),
            pool: entries,
            place: 0,
            prize: "",
            winner,
          });
        }}
      >
        <Flag />
        {running ? "En carrera…" : "Carrera de prueba"}
      </Action>
    </div>
  );
}
