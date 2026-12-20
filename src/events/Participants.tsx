import { Action, Back } from "../shared/Action";
import { useRef, useState } from "react";
import { Pencil, Trash2, UserPlus, ChevronRight, Users, X } from "lucide-react";
import { changePlayer, type Change } from "./changePlayer";
import type { Competition, Editor } from "./model";
import { eligible } from "../raffle/application";
import { complete } from "../shared/ui";
export function Face({ name }: { name: string }) {
  const hue =
    Array.from(name).reduce((sum, c) => sum * 7 + c.charCodeAt(0), 0) % 360;
  return (
    <span
      className="face"
      style={{
        background: "hsl(" + hue + " 42% 26%)",
        color: "hsl(" + hue + " 90% 87%)",
      }}
    >
      {Array.from(name).slice(0, 2).join("").toUpperCase()}
    </span>
  );
}
export function Preview({
  event: e,
  href = "#participantes/" + e.id,
}: {
  event: Competition;
  href?: string;
}) {
  const pool = eligible(e);
  return (
    <section className="lineup">
      <h3>
        <Users /> Participantes
      </h3>
      <small>
        {pool.length} de {e.players.length} en la ruleta
      </small>
      <div>
        {pool.slice(0, 6).map((name, i) => (
          <a key={name} href={href}>
            <Face name={name} />
            <strong>{name}</strong>
            <small>#{i + 1}</small>
          </a>
        ))}
      </div>
      <a href={href}>
        Ver todos los participantes <ChevronRight />
      </a>
    </section>
  );
}
export function Participants({ event: e, save }: Editor) {
  const modal = useRef<HTMLDialogElement>(null);
  const [action, set] = useState<Change>({ kind: "add" });
  const [error, warn] = useState("");
  const [query, search] = useState("");
  const wheel = e.format === "wheel";
  const pool = eligible(e);
  const locked = Object.keys(e.results).length > 0;
  const filtered = e.players.filter((n) =>
    n.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function open(change: Change) {
    warn("");
    set(change);
    modal.current?.showModal();
  }
  return (
    <>
      <Back eventId={e.id} />
      <section className="eventBanner">
        <div>
          <small>{e.title}</small>
          <h2>Participantes · {e.players.length}</h2>
        </div>
      </section>
      <div className="peopleTools">
        <input
          type="search"
          placeholder="Buscar participante"
          aria-label="Buscar participante"
          value={query}
          onChange={(ev) => search(ev.target.value)}
        />
        <small>
          {!e.owned
            ? "Solo lectura · Evento de otro organizador"
            : locked
              ? "Puedes corregir nombres. Para cambiar los cruces, deshaz los resultados."
              : wheel && complete(e)
                ? "Sorteo finalizado"
                : e.players.length + " de 50 plazas ocupadas"}
        </small>
        {e.owned && !locked && !(wheel && complete(e)) && (
          <Action
            disabled={e.players.length >= 50}
            onClick={() => open({ kind: "add" })}
          >
            <UserPlus />
            <span>
              Agregar<span className="longLabel"> participante</span>
            </span>
          </Action>
        )}
      </div>
      <div className="people">
        {filtered.map((name) => {
          const a = e.awards.find((a) => a.name === name);
          return (
            <article key={name}>
              <Face name={name} />
              <div>
                <strong>{name}</strong>
                <small>
                  {a
                    ? "Ganador · " + (a.prize || "Sin premio")
                    : wheel
                      ? complete(e)
                        ? "Sin premio"
                        : "Ruleta · #" + (pool.indexOf(name) + 1)
                      : "Victorias · " +
                        Object.values(e.results).filter((n) => n === name)
                          .length}
                </small>
              </div>
              {e.owned && (
                <>
                  <Action
                    variant="secondary"
                    aria-label={"Editar " + name}
                    onClick={() => open({ kind: "rename", name })}
                  >
                    <Pencil />
                  </Action>
                  {!a && !locked && !complete(e) && (
                    <Action
                      variant="danger"
                      aria-label={"Eliminar " + name}
                      onClick={() => open({ kind: "remove", name })}
                    >
                      <Trash2 />
                    </Action>
                  )}
                </>
              )}
            </article>
          );
        })}
      </div>
      {!filtered.length && <p>No hay coincidencias.</p>}
      <dialog ref={modal} aria-label="Participante">
        <form
          key={action.kind + ("name" in action ? action.name : "")}
          className="personForm"
          onSubmit={async (ev) => {
            ev.preventDefault();
            try {
              const form = ev.currentTarget;
              const input = String(new FormData(form).get("name") ?? "");
              changePlayer(e, action, input);
              if (await save({ kind: "participants", action, input })) {
                form.reset();
                search("");
                modal.current?.close();
              } else warn("No se pudo guardar.");
            } catch (err) {
              warn((err as Error).message);
            }
          }}
        >
          <div className="spread">
            <h3>
              {action.kind === "add"
                ? "Nuevo participante"
                : action.kind === "rename"
                  ? "Editar nombre"
                  : "Eliminar participante"}
            </h3>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={() => modal.current?.close()}
            >
              <X />
            </button>
          </div>
          {action.kind === "remove" ? (
            <p>¿Eliminar a {action.name} de este evento?</p>
          ) : (
            <label>
              Nombre
              <input
                name="name"
                required
                maxLength={28}
                defaultValue={action.kind === "rename" ? action.name : ""}
              />
            </label>
          )}
          {error && <strong role="alert">{error}</strong>}
          <Action>{action.kind === "remove" ? "Eliminar" : "Guardar"}</Action>
        </form>
      </dialog>
    </>
  );
}
