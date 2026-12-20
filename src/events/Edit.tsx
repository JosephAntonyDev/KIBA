import { Visibility, readVisibility } from "./Visibility";
import { LeagueOptions } from "../tournament/LeagueOptions";
import { readPlan } from "../tournament/schedule";
import { Action, Back } from "../shared/Action";
import { useState, useRef } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { GamePicker } from "../games/Catalog";
import { Places } from "./Places";
import { CoverPicker } from "./CoverPicker";
import { editEvent } from "./manage";
import type { Editor } from "./model";
import "./edit.css";
export function Edit({
  event: e,
  save,
  remove,
}: Editor & { remove: () => Promise<boolean | undefined> }) {
  const [places, place] = useState(e.prizes.length);
  const [deleting, set] = useState(false);
  const [error, warn] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const back = "#evento/" + e.id;
  if (!e.owned)
    return <a href={back}>Solo el creador puede editar. Volver al evento</a>;
  const started = !!(e.awards.length || Object.keys(e.results).length);
  return (
    <div className="editEvent">
      <Back eventId={e.id} />
      <h2>Editar evento</h2>
      <form
        className="panel"
        onSubmit={async (ev) => {
          ev.preventDefault();
          const data = new FormData(ev.currentTarget);
          const read = (key: string) => String(data.get(key)).trim();
          try {
            const next = editEvent(e, {
              title: read("title"),
              visibility: readVisibility(data),
              game: read("game"),
              cover: read("cover"),
              plan: started ? e.plan : readPlan(data),
              prizes: data.getAll("prize").map((p) => String(p).trim()),
            });
            if (await save({ kind: "edit", event: next })) location.hash = back;
          } catch (err) {
            warn((err as Error).message);
          }
        }}
      >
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
          <GamePicker initial={e.game} />
        </div>
        <Visibility initial={e.visibility} />
        <CoverPicker initial={e.cover} />
        {!started && (e.format === "mixed" || e.format === "league") && (
          <LeagueOptions
            initial={e.plan ?? { opponents: 0, target: 0, minutes: 10 }}
            count={e.players.length}
            qualified={e.format === "mixed" ? e.qualifiers : 0}
            places={places}
          />
        )}
        <Places
          onPlaces={place}
          format={e.format}
          count={e.players.length}
          initial={e.prizes}
          locked={started}
        />
        {started && (
          <small>
            Los premios editados también se actualizarán en el historial. Para
            cambiar la cantidad de lugares, reinicia el evento.
          </small>
        )}
        {error && <strong role="alert">{error}</strong>}
        <Action>Guardar cambios</Action>
      </form>
      <section className="panel actions">
        <h3>Administrar evento</h3>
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
      <dialog ref={dialog} aria-label="Confirmar acción">
        <h3>
          {deleting ? "¿Eliminar" : "¿Reiniciar"} {e.title}?
        </h3>
        <p>
          {deleting
            ? "Se eliminarán el evento, sus participantes y su historial de resultados."
            : "Se borrarán los resultados y ganadores del historial. Conservarás participantes, premios y configuración."}{" "}
          Esta acción no se puede deshacer.
        </p>
        <div className="line">
          <button onClick={() => dialog.current?.close()}>Cancelar</button>
          <Action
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
    </div>
  );
}
