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
  ArrowUpRight,
  LayoutGrid,
  List,
} from "lucide-react";
import { formats, type Competition } from "./model";
import { Status, Type, Meta, status } from "../shared/ui";
function Featured({ event: e }: { event: Competition }) {
  return (
    <section className="hero">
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
        Ver torneo <ArrowRight />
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
  const featured = events.find((e) => e.id === "ronin");
  const normalize = (s: string) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const filtering = !!query.trim() || filter !== "Todos los estados";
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
      {!visible.length && (
        <p>
          Sin eventos que coincidan.{" "}
          <button
            onClick={() => {
              setQuery("");
              setFilter("Todos los estados");
            }}
          >
            Limpiar filtros
          </button>
        </p>
      )}
    </>
  );
}
