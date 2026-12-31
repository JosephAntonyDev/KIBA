import { Action, Back } from "../shared/Action";
import { useRef, useState } from "react";
import { Pencil, Search, Trash2, UserPlus, X } from "lucide-react";
import { Portrait } from "../community/Portrait";
import "./participants.css";
import { changePlayer, type Change } from "./changePlayer";
import type { Editor } from "./model";
import { eligible, splits, teamIssue } from "../raffle/application";
import { plural } from "../shared/dates";
export function Participants({ event: e, save }: Editor) {
  const modal = useRef<HTMLDialogElement>(null);
  const [action, set] = useState<Change>({ kind: "add" });
  const [error, warn] = useState("");
  const [query, search] = useState("");
  const wheel = e.format === "wheel";
  const split = splits(e);
  const pool = eligible(e);
  const locked =
    !!Object.keys(e.heroDuels ?? {}).length ||
    Object.keys(e.results).length > 0;
  // Al sortear, la lista queda congelada para que el resultado se pueda comprobar.
  const frozen = wheel && e.awards.length > 0;
  const filtered = e.players.filter((n) =>
    n.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function open(change: Change) {
    warn("");
    set(change);
    modal.current?.showModal();
  }
  return (
    <main className="wrap">
      <Back eventId={e.id} />
      <h1>Participantes</h1>
      <p>{e.title}</p>
      <div className="peopleTools">
        <label className="gameSearch">
          <Search />
          <input
            type="search"
            placeholder="Buscar participante"
            aria-label="Buscar participante"
            value={query}
            onChange={(ev) => search(ev.target.value)}
          />
        </label>
        <small>
          {!e.owned
            ? "Solo quien organiza puede cambiar la lista."
            : locked
              ? "Puedes corregir nombres. Para cambiar los cruces, deshaz los resultados."
              : frozen
                ? "La lista quedó fija al empezar el sorteo."
                : e.players.length + " de 50 lugares ocupados"}
        </small>
        {e.owned && !locked && !frozen && (
          <Action
            disabled={e.players.length >= 50}
            onClick={() => open({ kind: "add" })}
          >
            <UserPlus />
            Agregar participante
          </Action>
        )}
      </div>
      {split && !frozen && e.owned && (
        <p role="status">
          {teamIssue(e.players.length, e.prizes.length) ||
            e.prizes.length +
              " equipos de " +
              e.players.length / e.prizes.length +
              " jugadores"}
        </p>
      )}
      <ul className="people">
        {filtered.map((name) => {
          const a = e.awards.find((a) => a.name === name);
          return (
            <li key={name}>
              <Portrait name={name} />
              <div>
                <strong>{name}</strong>
                <small>
                  {a
                    ? split
                      ? a.prize
                      : "Ganó" + (a.prize ? ": " + a.prize : "")
                    : wheel
                      ? pool.includes(name)
                        ? "En el sorteo"
                        : "Fuera del sorteo"
                      : plural(
                          Object.values(e.results).filter((n) => n === name)
                            .length,
                          "victoria",
                        )}
                </small>
              </div>
              {e.owned && !frozen && (
                <>
                  <Action
                    variant="secondary"
                    aria-label={"Editar " + name}
                    onClick={() => open({ kind: "rename", name })}
                  >
                    <Pencil />
                  </Action>
                  {!a && !locked && (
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
            </li>
          );
        })}
      </ul>
      {!filtered.length && <p>Nadie coincide con esa búsqueda.</p>}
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
    </main>
  );
}
