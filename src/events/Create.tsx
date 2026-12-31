import { HeroOptions, readBans } from "../tournament/heroes/Picker";
import { games, gameFor } from "../games/library";
import { useState } from "react";
import { WheelPicker, readWheelStyle } from "../raffle/WheelPicker";
import { RacePicker } from "../raffle/RacePicker";
import { ChartNoAxesColumn, Gift, GitFork, Trophy } from "lucide-react";
import { parseNames, type Clan } from "../community/account";
import { Roster } from "../community/Roster";
import { GamePicker } from "../games/Picker";
import { modes, teamCounts, type Mode } from "../raffle/application";
import {
  ModePicker,
  RaffleOptions,
  readOptions,
} from "../raffle/RaffleOptions";
import { Action, Back } from "../shared/Action";
import { LeagueOptions } from "../tournament/LeagueOptions";
import { readPlan } from "../tournament/schedule";
import { type Draft, validate, defaultCover } from "./application";
import { CoverPicker } from "./CoverPicker";
import { formats, type Competition, type Format } from "./model";
import { Places } from "./Places";
import { readStart, StartsAt } from "./StartsAt";
import { Visibility, readVisibility } from "./Visibility";
import "./create.css";
import "../raffle/raffle.css";

const options: Record<
  Format,
  { Icon: typeof Gift; name: string; hint: string }
> = {
  cup: {
    Icon: GitFork,
    name: formats.cup,
    hint: "Quien gana avanza. Con tres lugares hay duelo por el bronce si hubo dos semifinales.",
  },
  league: {
    Icon: ChartNoAxesColumn,
    name: formats.league,
    hint: "Todos suman puntos. Eliges cuántos rivales tiene cada quien y cómo se decide el primer lugar.",
  },
  mixed: {
    Icon: Trophy,
    name: formats.mixed,
    hint: "Primero liga y después eliminación directa entre los mejores.",
  },
  wheel: {
    Icon: Gift,
    name: "Sorteo",
    hint: "Reparte premios o arma equipos al azar, con un resultado que cualquiera puede comprobar.",
  },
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
  const [game, chooseGame] = useState((gameFor(initial ?? "") ?? games[0]).id);
  const [qualified, qualify] = useState(2);
  const [places, place] = useState(1);
  const [format, set] = useState<Format>("cup");
  const [mode, pick] = useState<Mode>("wheel");
  const [team, join] = useState(clanId ?? "");
  const [names, edit] = useState(
    clans.find((c) => c.id === clanId)?.members.join("\n") ?? "",
  );
  const [error, warn] = useState("");
  const players = parseNames(names);
  const wheel = format === "wheel";
  const split = wheel && modes[mode].kind === "split";
  return (
    <main className="wrap">
      <form
        className="panel eventForm"
        onChange={() => warn("")}
        onSubmit={async (ev) => {
          ev.preventDefault();
          const data = new FormData(ev.currentTarget);
          const read = (key: string) => String(data.get(key) ?? "").trim();
          const prizes = data.getAll("prize").map((p) => String(p).trim());
          const clan = clans.find((c) => c.id === read("clan"));
          const draft = {
            title: read("title"),
            visibility: readVisibility(data),
            cover: read("cover"),
            game: read("game"),
            format,
            heroBans: readBans(data),
            wheelStyle: readWheelStyle(data),
            players,
            prizes,
            qualifiers: Number(read("count")),
            plan: readPlan(data),
            startsAt: readStart(data),
            clan: clan?.name,
            clanId: clan?.id,
            ...(wheel && { raffle: readOptions(data, mode) }),
          };
          const issue = validate(draft);
          if (issue) return warn(issue);
          const event = await save(draft);
          if (event && location.hash.split("/")[0] === "#crear") {
            // Sustituye el formulario ya enviado por el listado correspondiente.
            history.replaceState(
              history.state,
              "",
              event.visibility === "public" ? "#explorar" : "#inicio",
            );
            location.hash = "evento/" + event.id;
          }
        }}
      >
        <Back />
        <h1>Crear evento</h1>
        <div className="pair">
          <label>
            Nombre del evento
            <input
              required
              name="title"
              maxLength={45}
              placeholder="Copa del clan"
              autoComplete="off"
            />
          </label>
          <GamePicker
            onChange={chooseGame}
            initial={initial === "clan" ? undefined : initial}
          />
        </div>
        <fieldset className="formats">
          <legend>Formato</legend>
          {(Object.keys(options) as Format[]).map((f) => {
            const { Icon, name, hint } = options[f];
            return (
              <label key={f}>
                <input
                  type="radio"
                  name="format"
                  value={f}
                  checked={format === f}
                  onChange={() => set(f)}
                />
                <Icon />
                <strong>{name}</strong>
                <small>{hint}</small>
              </label>
            );
          })}
        </fieldset>
        {!wheel && game === "mlbb" && <HeroOptions />}
        {wheel && <ModePicker mode={mode} pick={pick} />}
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
        <Roster
          clans={clans}
          initial={clanId}
          names={names}
          edit={edit}
          onClan={join}
        />
        {(format === "mixed" || format === "league") && (
          <LeagueOptions
            count={players.length}
            qualified={format === "mixed" ? qualified : 0}
            places={places}
          />
        )}
        <Places
          key={String(split)}
          count={players.length}
          format={format}
          split={split}
          onPlaces={place}
        />
        {wheel && !split && <RaffleOptions players={players} clan={team} />}
        {wheel && mode === "wheel" && <WheelPicker players={players} />}
        {wheel && mode === "race" && <RacePicker players={players} />}
        <StartsAt />
        <Visibility />
        <details>
          <summary>Portada del evento</summary>
          <CoverPicker key={format} initial={defaultCover(format)} />
        </details>
        {error && <strong role="alert">{error}</strong>}
        <Action disabled={split && !teamCounts(players.length).length}>
          Crear {wheel ? "sorteo" : "torneo"}
        </Action>
      </form>
    </main>
  );
}
