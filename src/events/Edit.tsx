import { HeroOptions, readBans } from "../tournament/heroes/Picker";
import { gameFor } from "../games/library";
import { Visibility, readVisibility } from "./Visibility";
import { WheelPicker, readWheelStyle } from "../raffle/WheelPicker";
import { RacePicker } from "../raffle/RacePicker";
import { LeagueOptions } from "../tournament/LeagueOptions";
import { readPlan } from "../tournament/schedule";
import { Action, Back } from "../shared/Action";
import { useState, useRef } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { GamePicker } from "../games/Picker";
import { modes, teamCounts, raffleOf, type Mode } from "../raffle/application";
import {
  ModePicker,
  RaffleOptions,
  readOptions,
} from "../raffle/RaffleOptions";
import { readStart, StartsAt } from "./StartsAt";
import { Places } from "./Places";
import { CoverPicker } from "./CoverPicker";
import { editEvent } from "./manage";
import type { Editor } from "./model";
import "./create.css";
import "../raffle/raffle.css";
export function Edit({
  event: e,
  save,
  remove,
}: Editor & { remove: () => Promise<boolean | undefined> }) {
  const [game, chooseGame] = useState(gameFor(e.game)?.id);
  const [places, place] = useState(e.prizes.length);
  const [mode, pick] = useState<Mode>(raffleOf(e).mode);
  const [deleting, set] = useState(false);
  const [error, warn] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const back = "#evento/" + e.id;
  if (!e.owned)
    return (
      <main className="wrap">
        <p>Solo quien creó el evento puede editarlo.</p>
        <Action href={back} variant="secondary">
          Volver al evento
        </Action>
      </main>
    );
  const started = !!(
    Object.keys(e.heroDuels ?? {}).length ||
    e.awards.length ||
    Object.keys(e.results).length
  );
  const wheel = e.format === "wheel";
  const split = wheel && modes[mode].kind === "split";
  return (
    <main className="wrap">
      <form
        className="panel eventForm"
        onSubmit={async (ev) => {
          ev.preventDefault();
          const data = new FormData(ev.currentTarget);
          const read = (key: string) => String(data.get(key)).trim();
          try {
            const next = editEvent(e, {
              title: read("title"),
              heroBans: started
                ? e.heroBans
                : (readBans(data) ?? (e.heroBans ? null : undefined)),
              wheelStyle: readWheelStyle(data),
              visibility: readVisibility(data),
              game: read("game"),
              cover: read("cover"),
              plan: started ? e.plan : readPlan(data),
              // Un reparto hecho ya no cambia de equipos.
              prizes:
                split && started
                  ? e.prizes
                  : data.getAll("prize").map((p) => String(p).trim()),
              startsAt: readStart(data),
              ...(wheel &&
                !started && {
                  raffle: { ...e.raffle, ...readOptions(data, mode) },
                }),
            });
            const raffle =
              wheel && !started ? readOptions(data, mode) : undefined;
            if (await save({ kind: "edit", event: next, raffle }))
              location.hash = back;
          } catch (err) {
            warn((err as Error).message);
          }
        }}
      >
        <Back eventId={e.id} />
        <h1>Editar evento</h1>
        <div className="pair">
          <label>
            Nombre del evento
            <input
              name="title"
              required
              defaultValue={e.title}
              maxLength={45}
            />
          </label>
          <GamePicker
            locked={started && !!e.heroBans}
            onChange={chooseGame}
            initial={e.game}
          />
        </div>
        {!wheel &&
          game === "mlbb" &&
          (!started ? (
            <HeroOptions initial={e.heroBans} />
          ) : (
            e.heroBans && (
              <p>Reinicia el torneo para cambiar los bloqueos de héroes.</p>
            )
          ))}
        {wheel && !started && <ModePicker mode={mode} pick={pick} />}
        {!started && (e.format === "mixed" || e.format === "league") && (
          <LeagueOptions
            initial={e.plan ?? { opponents: 0, target: 0, minutes: 10 }}
            count={e.players.length}
            qualified={e.format === "mixed" ? e.qualifiers : 0}
            places={places}
          />
        )}
        {!(split && started) && (
          <Places
            key={String(split)}
            onPlaces={place}
            format={e.format}
            split={split}
            method={e.raffle?.teamMethod}
            count={e.players.length}
            initial={
              split === (modes[raffleOf(e).mode].kind === "split")
                ? e.prizes
                : undefined
            }
            locked={started}
          />
        )}
        {wheel && !split && !started && (
          <RaffleOptions
            initial={e.raffle}
            players={e.players}
            clan={e.clanId}
          />
        )}
        {wheel && mode === "race" && !started && (
          <RacePicker players={e.players} initial={e.raffle} />
        )}
        {wheel && mode === "wheel" && (
          <WheelPicker
            rule={e.raffle?.rule}
            locked={started}
            players={e.players}
            initial={e.wheelStyle}
            weights={e.raffle?.weights}
          />
        )}
        <StartsAt initial={e.startsAt} />
        <Visibility initial={e.visibility} />
        <details>
          <summary>Portada del evento</summary>
          <CoverPicker initial={e.cover} />
        </details>
        {started && (
          <small>
            Si cambias un premio, también cambia en el historial. Para cambiar
            la cantidad de lugares, reinicia el evento.
          </small>
        )}
        {error && <strong role="alert">{error}</strong>}
        <Action
          disabled={split && !started && !teamCounts(e.players.length).length}
        >
          Guardar cambios
        </Action>
      </form>
      <section className="panel eventAdmin">
        <h2>Administrar evento</h2>
        <Action
          variant="secondary"
          onClick={() => {
            set(false);
            dialog.current?.showModal();
          }}
        >
          <RotateCcw />
          Reiniciar evento
        </Action>
        <Action
          variant="danger"
          onClick={() => {
            set(true);
            dialog.current?.showModal();
          }}
        >
          <Trash2 />
          Eliminar evento
        </Action>
      </section>
      <dialog ref={dialog} className="confirm" aria-label="Confirmar acción">
        <h3>
          {deleting ? "¿Eliminar" : "¿Reiniciar"} {e.title}?
        </h3>
        <p>
          {deleting
            ? "Se eliminarán el evento, sus participantes y su historial de resultados."
            : "Se borrarán los resultados y ganadores del historial. Conservarás participantes, premios y configuración."}{" "}
          {!deleting &&
            e.heroBans &&
            "También se borrarán los bloqueos y héroes de cada duelo. Se mantendrán los bloqueos del torneo. "}
          Esta acción no se puede deshacer.
        </p>
        <div className="line">
          <button onClick={() => dialog.current?.close()}>Cancelar</button>
          <Action
            variant={deleting ? "danger" : "primary"}
            onClick={async () => {
              dialog.current?.close();
              if (deleting ? await remove() : await save({ kind: "reset" }))
                location.hash = deleting ? "inicio" : back;
            }}
          >
            {deleting ? "Eliminar" : "Reiniciar"}
          </Action>
        </div>
      </dialog>
    </main>
  );
}
