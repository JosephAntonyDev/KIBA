import { useState, useRef } from "react";
import { ArrowLeft, RotateCcw, Trash2 } from "lucide-react";
import { GamePicker } from "../games/Catalog";
import { Places } from "./Places";
import { CoverPicker } from "./CoverPicker";
import { editEvent, resetEvent } from "./manage";
import type { Editor } from "./model";
import "./edit.css";
export function Edit({
  event: e,
  save,
  remove,
}: Editor & { remove: () => boolean }) {
  const [deleting, set] = useState(false);
  const [error, warn] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const back = "#evento/" + e.id;
  if (!e.owned)
    return <a href={back}>Solo el creador puede editar. Volver al evento</a>;
  const started = !!(e.awards.length || Object.keys(e.results).length);
  return (
    <div className="editEvent">
      <a href={back} className="back">
        <ArrowLeft />
        Volver al evento
      </a>
      <h2>Editar evento</h2>
      <form
        className="panel"
        onSubmit={(ev) => {
          ev.preventDefault();
          const data = new FormData(ev.currentTarget);
          if (!data.has("cover"))
            return warn("Espera a que se cargue la imagen.");
          const read = (key: string) => String(data.get(key)).trim();
          try {
            const next = editEvent(e, {
              title: read("title"),
              game: read("game"),
              cover: read("cover"),
              prizes: data.getAll("prize").map((p) => String(p).trim()),
            });
            if (save(next)) location.hash = back;
            else warn("No se pudo guardar. Prueba con una imagen más pequeña.");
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
        <CoverPicker initial={e.cover} />
        <Places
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
        <button className="primary">Guardar cambios</button>
      </form>
      <section className="panel actions">
        <h3>Administrar evento</h3>
        <button
          onClick={() => {
            set(false);
            dialog.current?.showModal();
          }}
        >
          <RotateCcw />
          Reiniciar evento
        </button>
        <button
          className="danger"
          onClick={() => {
            set(true);
            dialog.current?.showModal();
          }}
        >
          <Trash2 />
          Eliminar evento
        </button>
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
          <button
            className="primary"
            onClick={() => {
              dialog.current?.close();
              if (deleting ? remove() : save(resetEvent(e)))
                location.hash = deleting ? "inicio" : back;
            }}
          >
            {deleting ? "Eliminar" : "Reiniciar"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
