import { create, validate } from "./application";
import { useState } from "react";
import { Gift, Trophy } from "lucide-react";
import { formats, type Competition, type Format } from "./model";
import { Back } from "../shared/ui";
const hints = {
  cup: "Quien gana avanza. Los perdedores de semifinales juegan por el bronce.",
  mixed:
    "Liga y eliminación directa. Si solo pasan dos, el tercero de la liga recibe el bronce.",
  league: "Todos contra todos. Gana quien acumule más puntos.",
  wheel: "Un premio por giro. Cada persona solo puede ganar una vez.",
};
export function Create({ save }: { save: (e: Competition) => boolean }) {
  const [format, set] = useState<Format>("cup");
  const [names, edit] = useState("");
  const [error, warn] = useState("");
  const players = names
    .split(/[\n,]/)
    .map((n) => n.trim())
    .filter(Boolean);
  const wheel = format === "wheel";
  return (
    <>
      <Back />
      <h2>Crear evento</h2>
      <form
        className="panel"
        onChange={() => warn("")}
        onSubmit={(ev) => {
          ev.preventDefault();
          const data = new FormData(ev.currentTarget);
          const read = (key: string) => String(data.get(key) ?? "").trim();
          const title = read("title"),
            game = read("game"),
            qualifiers = Number(read("count"));
          const prizes = wheel
            ? read("prizes")
                .split("\n")
                .map((x) => x.trim())
                .filter(Boolean)
            : [1, 2, 3].slice(0, players.length).map((i) => read("p" + i));
          const draft = { title, game, format, players, prizes, qualifiers };
          const issue = validate(draft);
          if (issue) return warn(issue);
          const event = create(draft, crypto.randomUUID());
          if (save(event)) location.hash = "evento/" + event.id;
        }}
      >
        <div className="pair">
          <label>
            Nombre del evento
            <input
              required
              name="title"
              maxLength={45}
              placeholder="Copa del clan"
            />
          </label>
          <label>
            Juego
            <input
              name="game"
              required
              maxLength={35}
              defaultValue="Mobile Legends"
            />
          </label>
        </div>
        <div className="formats">
          {(Object.keys(formats) as Format[]).map((f) => (
            <button
              type="button"
              key={f}
              aria-pressed={format === f}
              onClick={() => {
                set(f);
                warn("");
              }}
            >
              {f === "wheel" ? <Gift /> : <Trophy />}
              {formats[f]}
            </button>
          ))}
        </div>
        <small>
          {hints[format]}{" "}
          {["mixed", "league"].includes(format) &&
            "Cada victoria suma 3 puntos. Los empates se resuelven por orden de inscripción."}
        </small>
        {format === "mixed" && (
          <label>
            Clasificados
            <select name="count">
              {[2, 4, 8, 16, 32].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Participantes ({players.length}/50)
          <textarea
            required
            rows={6}
            placeholder="Pega los nombres en orden de siembra, uno por línea o separados por comas."
            value={names}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        {wheel ? (
          <label>
            Premios en orden de giro
            <textarea
              required
              rows={4}
              name="prizes"
              placeholder="Un premio por línea. Repite el premio si lo darás a varias personas."
            />
          </label>
        ) : (
          <div className="pair">
            {[1, 2, 3].slice(0, players.length === 2 ? 2 : 3).map((i) => (
              <label key={i}>
                Premio · {i}º lugar
                <input maxLength={60} name={"p" + i} placeholder="Opcional" />
              </label>
            ))}
          </div>
        )}
        {error && <strong role="alert">{error}</strong>}
        <button className="primary">Crear {wheel ? "sorteo" : "torneo"}</button>
      </form>
    </>
  );
}
