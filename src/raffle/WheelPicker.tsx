import type { WheelStyle } from "../events/model";
import type { Raffle } from "./application";
import { useState } from "react";
import { Eye } from "lucide-react";
import { Action } from "../shared/Action";
import { validNames } from "../community/account";
import { WheelPreview } from "./WheelPreview";
import type { Entry } from "./fair";
import { designs, Hub, Rim, Sector } from "./stages/wheelArt";
import { slices } from "./motion";
import "./wheelDesign.css";

const sample = slices(
  ["A", "B", "C", "D"].map((name) => ({ name, weight: 1 })),
);
const keys = Object.keys(designs) as WheelStyle[];
export function readWheelStyle(data: FormData) {
  return keys.find((key) => key === data.get("wheelStyle"));
}
export function WheelPicker({
  rule = "first",
  locked,
  initial = "classic",
  players,
  weights,
}: {
  initial?: WheelStyle;
  rule?: Raffle["rule"];
  locked?: boolean;
  players: string[];
  weights?: Record<string, number>;
}) {
  const [selected, select] = useState(initial);
  const [win, setWin] = useState(rule);
  const [preview, setPreview] = useState<Entry[]>();
  const issue =
    players.length < 2
      ? "Agrega al menos dos participantes para probar la ruleta."
      : players.length > 50 || !validNames(players)
        ? "Usa hasta 50 nombres únicos de máximo 28 caracteres."
        : "";
  return (
    <div className="wheelSelection">
      <label>
        Cuándo se gana
        <select
          name="rule"
          value={win}
          disabled={locked}
          onChange={(e) => setWin(e.target.value as typeof win)}
        >
          <option value="first">Al primer giro</option>
          <option value="third">Al tercer giro</option>
          <option value="last">Último en pie</option>
        </select>
      </label>
      <small>
        {win === "third"
          ? "Los dos primeros giros son de prueba. Todos siguen en juego hasta el tercero."
          : win === "last"
            ? "Cada giro elimina a una persona. La última gana. Para cada premio se reinicia la ronda con quienes puedan ganar."
            : "El primer nombre que salga gana el premio."}
      </small>
      <fieldset className="modes wheelPicker">
        <legend>Diseño de la ruleta</legend>
        {keys.map((design) => (
          <label key={design} data-wheel={design}>
            <input
              type="radio"
              name="wheelStyle"
              value={design}
              checked={design === selected}
              onChange={() => select(design)}
            />
            <svg
              className="sketch wheelSample"
              viewBox="-270 -286 540 556"
              aria-hidden="true"
            >
              <Rim design={design} />
              <g transform={design === "classic" ? undefined : "rotate(-45)"}>
                {sample.map((part, i) => (
                  <Sector
                    key={i}
                    design={design}
                    part={part}
                    index={i}
                    count={4}
                    preview
                  />
                ))}
              </g>
              <Hub design={design} />
              <path d="M-27 -280H27L0 -201Z" fill={designs[design].accent} />
            </svg>
            <strong>{designs[design].name}</strong>
          </label>
        ))}
      </fieldset>
      {issue && <small>{issue}</small>}
      <Action
        variant="secondary"
        type="button"
        disabled={!!issue}
        onClick={(e) => {
          const data = new FormData(e.currentTarget.form!);
          const tickets: Record<string, number> = data.has("weights")
            ? JSON.parse(String(data.get("weights")))
            : (weights ?? {});
          setPreview(
            players.map((name) => ({
              name,
              weight: Object.hasOwn(tickets, name) ? tickets[name] : 1,
            })),
          );
        }}
      >
        <Eye />
        Vista previa y giro de prueba
      </Action>
      {preview && (
        <WheelPreview
          rule={win}
          design={selected}
          select={select}
          pool={preview}
          close={() => setPreview(undefined)}
        />
      )}
    </div>
  );
}
