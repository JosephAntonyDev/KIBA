import { Action } from "../shared/Action";
import { GamePicker } from "../games/Catalog";
import { Roster } from "../community/Roster";
import { parseNames, type Clan } from "../community/account";
import { Places } from "./Places";
import { create, validate } from "./application";
import { useState } from "react";
import { Gift, Trophy } from "lucide-react";
import { formats, type Competition, type Format } from "./model";
import { Back } from "../shared/ui";
const hints = {
  cup: "Quien gana avanza. Si eliges tres lugares, habrá duelo por el bronce cuando haya dos semifinales.",
  mixed:
    "Liga y eliminación directa. Con dos finalistas, el tercer lugar se toma de la tabla.",
  league: "Todos contra todos. Gana quien acumule más puntos.",
  wheel: "Un premio por giro. Cada persona solo puede ganar una vez.",
};
export function Create({
  save,
  clans,
  initial,
  clanId,
}: {
  clans: Clan[];
  initial?: string;
  clanId?: string;
  save: (e: Competition) => boolean;
}) {
  const [format, set] = useState<Format>("cup");
  const [names, edit] = useState(
    clans.find((c) => c.id === clanId)?.members.join("\n") ?? "",
  );
  const [error, warn] = useState("");
  const players = parseNames(names);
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
          const prizes = data.getAll("prize").map((p) => String(p).trim());
          const clan = clans.find((c) => c.id === read("clan"));
          const draft = {
            title,
            game,
            format,
            players,
            prizes,
            qualifiers,
            clan: clan?.name,
            clanId: clan?.id,
          };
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
          <GamePicker initial={initial} />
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
        <Roster clans={clans} initial={clanId} names={names} edit={edit} />
        <Places count={players.length} format={format} />
        {error && <strong role="alert">{error}</strong>}
        <Action>Crear {wheel ? "sorteo" : "torneo"}</Action>
      </form>
    </>
  );
}
