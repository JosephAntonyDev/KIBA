import { Plus, ArrowRight, RefreshCw } from "lucide-react";
import { Action } from "../shared/Action";
import { filters, publicEvents, type Filter } from "./directory";
import { useDirectory } from "./useDirectory";
import { EventTile } from "./EventTile";

export function Showcase({
  filter,
  preview = false,
}: {
  filter: string;
  preview?: boolean;
}) {
  const selected = Object.hasOwn(filters, filter)
    ? (filter as Filter)
    : "todos";
  const { items, next, state, loadMore } = useDirectory(publicEvents, selected);
  const noun = selected === "todos" ? "eventos" : selected;
  const Heading = preview ? "h2" : "h1";
  if (preview && !items.length) return null;
  return (
    <section
      className="showcase wrap"
      id={preview ? undefined : "explorar"}
      aria-labelledby="exploreTitle"
    >
      <div className="catalogHeading">
        <Heading id="exploreTitle">
          {preview ? "Eventos recientes" : "Explora eventos"}
        </Heading>
        {preview ? (
          <Action variant="secondary" href="#explorar">
            Ver todos <ArrowRight />
          </Action>
        ) : (
          <div
            className="catalogFilters"
            role="group"
            aria-label="Filtrar eventos"
          >
            {Object.entries(filters).map(([key, label]) => (
              <a
                key={key}
                aria-current={selected === key ? "page" : undefined}
                href={"#explorar/" + key}
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </div>
      <p>Sigue los torneos y sorteos públicos sin iniciar sesión.</p>
      <div aria-live="polite" className="catalogContent">
        {items.length > 0 && (
          <div className="tileGrid">
            {(preview ? items.slice(0, 3) : items).map((item) => (
              <EventTile key={item.id} item={item} />
            ))}
          </div>
        )}
        {state === "loading" ? (
          <p role="status">Cargando {noun}…</p>
        ) : state === "error" ? (
          <div className="directoryNotice">
            <h3>No pudimos cargar los eventos</h3>
            <Action variant="secondary" onClick={loadMore}>
              <RefreshCw />
              Reintentar
            </Action>
          </div>
        ) : !items.length ? (
          <div className="directoryNotice">
            <h3>Aún no hay {noun} públicos</h3>
            <p>
              ¿Organizas uno? Elige «Público» al crear el evento para que
              aparezca aquí.
            </p>
            <Action href="#crear">
              <Plus /> Crear evento
            </Action>
          </div>
        ) : (
          !preview &&
          next !== null && (
            <Action variant="secondary" onClick={loadMore}>
              Cargar más
            </Action>
          )
        )}
      </div>
    </section>
  );
}
