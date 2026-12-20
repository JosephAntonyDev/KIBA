import { Visibility, readVisibility } from "./Visibility";
import { CoverPicker } from "./CoverPicker";
import { LeagueOptions } from "../tournament/LeagueOptions";
import { readPlan } from "../tournament/schedule";
import { Action } from "../shared/Action";
import { GamePicker } from "../games/Catalog";
import { Roster } from "../community/Roster";
import { parseNames, type Clan } from "../community/account";
import { Places } from "./Places";
import { type Draft, validate, defaultCover } from "./application";
import { useState } from "react";
import { Gift, Trophy } from "lucide-react";
import { formats, type Competition, type Format } from "./model";
import { Back } from "../shared/ui";
const hints = {
  cup: "Quien gana avanza. Si eliges tres lugares, habrá duelo por el bronce cuando haya dos semifinales.",
  mixed:
    "Liga y eliminación directa. Con dos finalistas, el tercer lugar se toma de la tabla.",
  league:
    "Elige cuántos rivales tendrá cada jugador y cómo se decide el primer lugar.",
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
  save: (e: Draft) => Promise<Competition | undefined>;
}) {
  const [qualified, qualify] = useState(2);
  const [places, place] = useState(1);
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
        onSubmit={async (ev) => {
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
            visibility: readVisibility(data),
            cover: read("cover"),
            game,
            format,
            players,
            prizes,
            qualifiers,
            plan: readPlan(data),
            clan: clan?.name,
            clanId: clan?.id,
          };
          const issue = validate(draft);
          if (issue) return warn(issue);
          const event = await save(draft);
          if (event) location.hash = "evento/" + event.id;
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
        <small>{hints[format]}</small>
        {format === "mixed" && (
          <label>
            Clasificados
            <select
              name="count"
              value={qualified}
              onChange={(ev) => qualify(+ev.target.value)}
            >
              {[2, 4, 8, 16, 32].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
        <Roster clans={clans} initial={clanId} names={names} edit={edit} />
        {(format === "mixed" || format === "league") && (
          <LeagueOptions
            count={players.length}
            qualified={format === "mixed" ? qualified : 0}
            places={places}
          />
        )}
        <Visibility />
        <details>
          <summary>Portada del evento</summary>
          <CoverPicker initial={defaultCover(format)} />
        </details>
        <Places count={players.length} format={format} onPlaces={place} />
        {error && <strong role="alert">{error}</strong>}
        <Action>Crear {wheel ? "sorteo" : "torneo"}</Action>
      </form>
    </>
  );
}
