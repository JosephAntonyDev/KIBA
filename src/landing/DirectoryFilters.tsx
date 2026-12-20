import {
  Search,
  Gamepad2,
  ChevronDown,
  ListFilter,
  RotateCcw,
} from "lucide-react";
import { games } from "../games/library";
import { statuses, type Criteria } from "./directory";
import "./directoryFilters.css";

type Props = {
  value: Criteria;
  change: (value: Criteria) => void;
  clear: () => void;
  active: boolean;
};
export function DirectoryFilters({ value, change, clear, active }: Props) {
  return (
    <div
      className="directoryFilters"
      role="search"
      aria-label="Buscar eventos públicos"
    >
      <label className="directorySearch">
        <Search />
        <input
          type="search"
          aria-label="Buscar evento, clan o juego"
          placeholder="Buscar evento, clan o juego"
          maxLength={80}
          value={value.q}
          onChange={(ev) => change({ ...value, q: ev.target.value })}
        />
      </label>
      <label data-active={!!value.game}>
        <Gamepad2 />
        <select
          aria-label="Filtrar por juego"
          value={value.game}
          onChange={(ev) => change({ ...value, game: ev.target.value })}
        >
          <option value="">Todos los juegos</option>
          {games.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <ChevronDown />
      </label>
      <label data-active={!!value.status}>
        <ListFilter />
        <select
          aria-label="Filtrar por estado"
          value={value.status}
          onChange={(ev) =>
            change({ ...value, status: ev.target.value as Criteria["status"] })
          }
        >
          <option value="">Todos los estados</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <ChevronDown />
      </label>
      <button
        type="button"
        onClick={clear}
        disabled={!active}
        title="Limpiar filtros"
        aria-label="Limpiar filtros"
      >
        <RotateCcw />
      </button>
    </div>
  );
}
