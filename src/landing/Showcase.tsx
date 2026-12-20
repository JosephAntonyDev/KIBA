import { useState } from "react";
import { DirectoryFilters } from "./DirectoryFilters";
import { Plus, ArrowRight, RefreshCw } from "lucide-react";
import { Action } from "../shared/Action";
import { emptyCriteria, filters, publicEvents, type Filter } from "./directory";
import { useDirectory } from "./useDirectory";
import { EventTile } from "./EventTile";

export function Showcase({
  filter,
  preview = false,
  clanId,
}: {
  filter: string;
  preview?: boolean;
  clanId?: string;
}) {
  const selected = Object.hasOwn(filters, filter)
    ? (filter as Filter)
    : "todos";
  const [criteria, change] = useState(
    clanId ? { ...emptyCriteria, clan: clanId } : emptyCriteria,
  );
  const active = Boolean(criteria.q.trim() || criteria.status || criteria.game);
  const clear = () => change(emptyCriteria);
  const { items, next, state, loadMore } = useDirectory(
    publicEvents,
    selected,
    criteria,
  );
  const noun = selected === "todos" ? "eventos" : selected;
  const Heading = preview || clanId ? "h2" : "h1";
  if (preview && !items.length) return null;
  return (
    <section
      className="showcase wrap"
      id={preview ? undefined : "explorar"}
      aria-labelledby="exploreTitle"
    >
      <div className="catalogHeading">
        <Heading id="exploreTitle">
          {preview
            ? "Eventos recientes"
            : clanId
              ? "Eventos públicos"
              : "Explora eventos"}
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
                href={(clanId ? "#clan/" + clanId + "/" : "#explorar/") + key}
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </div>
      {!clanId && (
        <p>Sigue los torneos y sorteos públicos sin iniciar sesión.</p>
      )}
      {!preview && !clanId && (
        <DirectoryFilters
          value={criteria}
          change={change}
          clear={clear}
          active={active}
        />
      )}
      <div aria-live="polite" className="catalogContent">
        {items.length > 0 && (
          <div className="tileGrid">
            {(preview ? items.slice(0, 3) : items).map((item) => (
              <EventTile
                key={item.id}
                item={clanId ? { ...item, clan: undefined } : item}
              />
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
        ) : !items.length && active ? (
          <div className="directoryNotice">
            <h3>Sin coincidencias</h3>
            <p>Prueba con otro nombre o cambia los filtros.</p>
            <Action variant="secondary" onClick={clear}>
              Restablecer búsqueda
            </Action>
          </div>
        ) : !items.length && clanId ? (
          <p>Este clan aún no tiene {noun} públicos.</p>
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
