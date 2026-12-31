import { useState } from "react";
import {
  ArrowRight,
  Gift,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trophy,
} from "lucide-react";
import { EventRow } from "../landing/EventRow";
import type { Listing } from "../landing/directory";
import { raffleOf, splits } from "../raffle/application";
import { Action } from "../shared/Action";
import { EmptyState } from "../shared/EmptyState";
import { Meta, Status, complete, status } from "../shared/ui";
import { coverUrl } from "./manage";
import type { Competition } from "./model";
import "./home.css";

const states = ["Todos los estados", "En curso", "Pendiente", "Finalizado"];
const titles: Record<string, string> = {
  inicio: "Mis eventos",
  torneos: "Mis torneos",
  sorteos: "Mis sorteos",
};
/** Un evento propio con la misma forma que los públicos. */
function toListing(e: Competition): Listing {
  const done = complete(e);
  return {
    id: e.id,
    title: e.title,
    game: e.game,
    cover: e.cover,
    format: e.format,
    playerCount: e.players.length,
    status: status(e),
    startsAt: e.startsAt ?? undefined,
    ...(e.format === "wheel" && { mode: raffleOf(e).mode }),
    ...(done && {
      finishedAt: e.awards.at(-1)?.at,
      champion: splits(e) ? undefined : e.awards[0]?.name,
    }),
  };
}
function Featured({ event: e }: { event: Competition }) {
  return (
    <section className="featured" aria-label="Tu evento pendiente">
      <div>
        <Status event={e} />
        <h2>{e.title}</h2>
        <Meta event={e} />
        <Action href={"#evento/" + e.id}>
          {e.format === "wheel" ? "Abrir sorteo" : "Abrir torneo"}
          <ArrowRight />
        </Action>
      </div>
      <img src={coverUrl(e.cover)} alt="" />
    </section>
  );
}
function Tile({ event: e }: { event: Competition }) {
  return (
    <a href={"#evento/" + e.id} className="tile">
      <img src={coverUrl(e.cover)} alt="" loading="lazy" decoding="async" />
      <div>
        <h3>{e.title}</h3>
        <small>{e.game}</small>
        <Status event={e} />
      </div>
    </a>
  );
}
export function Home({
  events,
  page,
}: {
  events: Competition[];
  page: string;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(states[0]);
  const [grid, setGrid] = useState(false);
  const home = page === "inicio";
  const normalize = (s: string) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const filtering = !!query.trim() || filter !== states[0];
  const own = events.filter(
    (e) => home || (e.format === "wheel") === (page === "sorteos"),
  );
  const featured =
    home && !filtering && own.length > 1
      ? own.find((e) => !complete(e))
      : undefined;
  const visible = own.filter(
    (e) =>
      e !== featured &&
      [e.title, e.game].some((s) => normalize(s).includes(normalize(query))) &&
      (filter === states[0] || status(e) === filter),
  );
  return (
    <main className="wrap myEvents">
      <div className="spread">
        <h1>{titles[page]}</h1>
        <Action href="#crear">
          <Plus />
          Crear evento
        </Action>
      </div>
      {featured && <Featured event={featured} />}
      {own.length > 0 && (
        <div className="toolbar">
          <label className="gameSearch">
            <Search />
            <input
              aria-label="Buscar en mis eventos"
              type="search"
              placeholder="Buscar evento"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <select
            aria-label="Filtrar por estado"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {states.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <div className="toggle" role="group" aria-label="Vista">
            {[List, LayoutGrid].map((Icon, i) => (
              <button
                key={i}
                aria-label={i ? "Portadas" : "Lista"}
                aria-pressed={grid === !!i}
                onClick={() => setGrid(!!i)}
              >
                <Icon />
              </button>
            ))}
          </div>
        </div>
      )}
      {grid ? (
        <div className="tiles">
          {visible.map((e) => (
            <Tile key={e.id} event={e} />
          ))}
        </div>
      ) : (
        <div className="eventList">
          {visible.map((e) => (
            <EventRow
              key={e.id}
              item={toListing(e)}
              href={"#evento/" + e.id}
              showClan={false}
            />
          ))}
        </div>
      )}
      {!own.length ? (
        <EmptyState
          icon={page === "sorteos" ? Gift : Trophy}
          title={
            page === "sorteos"
              ? "Aún no has creado sorteos"
              : page === "torneos"
                ? "Aún no has creado torneos"
                : "Tu primer evento empieza aquí"
          }
          description={
            page === "sorteos"
              ? "Reparte premios o arma equipos entre los integrantes de tu clan."
              : "Elige un juego, agrega a tu gente y comparte el enlace para que lo sigan en vivo."
          }
        >
          <Action href="#crear" variant="secondary">
            <Plus />
            Crear evento
          </Action>
        </EmptyState>
      ) : (
        !visible.length &&
        filtering && (
          <EmptyState
            icon={Search}
            title="Sin coincidencias"
            description="Prueba con otro nombre o cambia el estado."
          >
            <button
              onClick={() => {
                setQuery("");
                setFilter(states[0]);
              }}
            >
              Quitar filtros
            </button>
          </EmptyState>
        )
      )}
    </main>
  );
}
