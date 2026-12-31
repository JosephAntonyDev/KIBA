import { useState } from "react";
import { CalendarDays, Plus, Search } from "lucide-react";
import { Action } from "../shared/Action";
import { EmptyState } from "../shared/EmptyState";
import { Failure, Loader } from "../shared/Feedback";
import { DirectoryFilters } from "./DirectoryFilters";
import { emptyCriteria, filters, publicEvents, type Filter } from "./directory";
import { EventRow } from "./EventRow";
import { useDirectory } from "./useDirectory";
import "./showcase.css";

/**
 * Eventos públicos. En la página de un juego la lista ya viene acotada y los
 * filtros por tipo no cambian de página.
 */
export function Showcase({ filter, game }: { filter: string; game?: string }) {
  const [local, choose] = useState<Filter>("todos");
  const selected = game
    ? local
    : Object.hasOwn(filters, filter)
      ? (filter as Filter)
      : "todos";
  const [criteria, change] = useState(
    game ? { ...emptyCriteria, game } : emptyCriteria,
  );
  const active =
    !game && Boolean(criteria.q.trim() || criteria.status || criteria.game);
  const clear = () => change(emptyCriteria);
  const { items, next, state, loadMore } = useDirectory(
    publicEvents,
    selected,
    criteria,
  );
  const noun = selected === "todos" ? "eventos" : selected;
  const Heading = game ? "h2" : "h1";
  return (
    <section
      className={"showcase" + (game ? "" : " wrap")}
      aria-labelledby="exploreTitle"
    >
      <div className="showcaseHead">
        <Heading id="exploreTitle">
          {game ? "Eventos" : "Eventos públicos"}
        </Heading>
        <div className="tabs" role="group" aria-label="Tipo de evento">
          {Object.entries(filters).map(([key, label]) =>
            game ? (
              <button
                key={key}
                aria-pressed={selected === key}
                onClick={() => choose(key as Filter)}
              >
                {label}
              </button>
            ) : (
              <a
                key={key}
                aria-current={selected === key ? "page" : undefined}
                href={"#explorar/" + key}
              >
                {label}
              </a>
            ),
          )}
        </div>
      </div>
      {!game && (
        <DirectoryFilters
          value={criteria}
          change={change}
          clear={clear}
          active={active}
        />
      )}
      <div aria-live="polite" className="catalogContent">
        {items.length > 0 && (
          <div className="eventList">
            {items.map((item) => (
              <EventRow key={item.id} item={item} />
            ))}
          </div>
        )}
        {state === "loading" ? (
          <Loader label={"Buscando " + noun + "…"} />
        ) : state === "error" ? (
          <Failure title="No pudimos cargar los eventos" retry={loadMore} />
        ) : !items.length && active ? (
          <EmptyState
            icon={Search}
            title="Sin coincidencias"
            description="Prueba con otro nombre o cambia los filtros."
          >
            <Action variant="secondary" onClick={clear}>
              Quitar filtros
            </Action>
          </EmptyState>
        ) : !items.length ? (
          <EmptyState
            icon={CalendarDays}
            title={"Aún no hay " + noun + " públicos"}
            description="Si organizas uno, elige «Público» al crearlo para que aparezca aquí."
          >
            <Action
              href={game ? "#crear/" + game : "#crear"}
              variant="secondary"
            >
              <Plus /> Crear evento
            </Action>
          </EmptyState>
        ) : (
          next !== null && (
            <Action variant="secondary" className="more" onClick={loadMore}>
              Cargar más
            </Action>
          )
        )}
      </div>
    </section>
  );
}
