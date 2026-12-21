import { EmptyState } from "../shared/EmptyState";
import { Action } from "../shared/Action";
import { coverUrl } from "./manage";
import { useState } from "react";
import {
  Star,
  ArrowRight,
  ChevronDown,
  Search,
  Users,
  GitFork,
  ChartNoAxesColumn,
  Gift,
  Trophy,
  ArrowUpRight,
  LayoutGrid,
  List,
} from "lucide-react";
import { formats, type Competition } from "./model";
import { Status, Type, Meta, status } from "../shared/ui";
function Featured({ event: e }: { event: Competition }) {
  return (
    <section
      className="hero"
      style={{
        backgroundImage:
          "linear-gradient(90deg,#08090be6,transparent 90%),url(" +
          coverUrl(e.cover) +
          ")",
      }}
    >
      <div className="line">
        <b>
          <Star fill="currentColor" />
          Destacado
        </b>
        <Status event={e} />
      </div>
      <h1>{e.title}</h1>
      <Meta event={e} />
      <Action href={"#evento/" + e.id}>
        {e.format === "wheel" ? "Ver sorteo" : "Ver torneo"} <ArrowRight />
      </Action>
    </section>
  );
}
function Card({ event: e }: { event: Competition }) {
  const wheel = e.format === "wheel";
  return (
    <a href={"#evento/" + e.id} className="card">
      <div
        className="art"
        style={{ backgroundImage: "url(" + coverUrl(e.cover) + ")" }}
      >
        <Type event={e} />
      </div>
      <div className="info">
        <div className="line">
          <small>{e.game}</small>
          <Status event={e} />
        </div>
        <h3>{e.title}</h3>
        <div className="facts">
          <span>
            <Users />
            {e.players.length}
          </span>
          <span>
            {wheel ? (
              <Gift />
            ) : e.format === "cup" ? (
              <GitFork />
            ) : (
              <ChartNoAxesColumn />
            )}
            {wheel
              ? e.prizes.length +
                (e.prizes.length === 1 ? " ganador" : " ganadores")
              : formats[e.format]}
          </span>
          <ArrowUpRight />
        </div>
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
  const [filter, setFilter] = useState("Todos los estados");
  const [list, setList] = useState(false);
  const home = page === "inicio";
  const featured =
    events.length > 1
      ? events.find((e) => status(e) !== "Finalizado")
      : undefined;
  const normalize = (s: string) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const filtering = !!query.trim() || filter !== "Todos los estados";
  if (home && !events.length)
    return (
      <section className="hero">
        <h1>Tu primera competencia</h1>
        <p style={{ color: "white" }}>Invita a tu clan a un torneo o sorteo.</p>
        <Action href="#crear">
          Crear evento <ArrowRight />
        </Action>
      </section>
    );
  const visible = events
    .filter((e) =>
      home
        ? filtering || e !== featured
        : (e.format === "wheel") === (page === "sorteos"),
    )
    .filter(
      (e) =>
        [e.title, e.game].some((s) =>
          normalize(s).includes(normalize(query)),
        ) &&
        (filter === "Todos los estados" || status(e) === filter),
    );
  return (
    <>
      {home && featured && <Featured event={featured} />}
      <div className="toolbar">
        <h2>{home ? "Mis eventos" : page}</h2>
        <label className="search">
          <Search />
          <input
            aria-label="Buscar eventos"
            type="search"
            placeholder="Buscar evento..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="filter">
          <select
            aria-label="Filtrar por estado"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["Todos los estados", "En curso", "Pendiente", "Finalizado"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
          <ChevronDown />
        </label>
        <div className="toggle">
          {[LayoutGrid, List].map((Icon, i) => (
            <button
              key={i}
              aria-label={i ? "Lista" : "Cuadrícula"}
              aria-pressed={list === !!i}
              onClick={() => setList(!!i)}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
      <div className={list ? "grid list" : "grid"}>
        {visible.map((e) => (
          <Card key={e.id} event={e} />
        ))}
      </div>
      {!visible.length &&
        (filtering ? (
          <EmptyState
            icon={Search}
            title="Sin coincidencias"
            description="Prueba con otro nombre o cambia el estado."
          >
            <button
              onClick={() => {
                setQuery("");
                setFilter("Todos los estados");
              }}
            >
              Limpiar filtros
            </button>
          </EmptyState>
        ) : (
          <EmptyState
            icon={page === "sorteos" ? Gift : Trophy}
            title={
              page === "sorteos"
                ? "Aún no has creado sorteos"
                : "Aún no has creado torneos"
            }
            description={
              page === "sorteos"
                ? "Crea un sorteo para repartir premios entre los integrantes de tu clan."
                : "Crea tu primer torneo para organizar los duelos de tu clan."
            }
          />
        ))}
    </>
  );
}
