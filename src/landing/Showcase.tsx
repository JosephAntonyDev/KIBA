import {
  ArrowUpRight,
  Users,
  Gamepad2,
  Trophy,
  ChartNoAxesColumn,
  Gift,
} from "lucide-react";
import { examples } from "./examples";
import { coverUrl } from "../events/manage";
import { formats } from "../events/model";
const filters = [
  ["todos", "Todos"],
  ["torneos", "Torneos"],
  ["sorteos", "Sorteos"],
] as const;

export function Examples({ filter }: { filter: string }) {
  const selected = filters.find(([value]) => value === filter)?.[0] ?? "todos";
  return (
    <section
      className="showcase wrap"
      tabIndex={-1}
      id="explorar"
      aria-labelledby="exploreTitle"
    >
      <div className="exampleHeading">
        <h2 id="exploreTitle">Explora eventos</h2>
        <div
          className="exampleFilters"
          role="group"
          aria-label="Filtrar ejemplos"
        >
          {filters.map(([value, label]) => (
            <a
              key={value}
              aria-current={value === selected ? "true" : undefined}
              href={"#explorar/" + value}
            >
              {label}
            </a>
          ))}
        </div>
      </div>
      <p>Abre un ejemplo y mira lo que verá tu clan.</p>
      <div className="examples" aria-live="polite">
        {examples
          .filter(
            (e) =>
              selected === "todos" ||
              (e.format === "wheel") === (selected === "sorteos"),
          )
          .map((e) => {
            const Icon =
              e.format === "wheel"
                ? Gift
                : e.format === "cup"
                  ? Trophy
                  : ChartNoAxesColumn;
            return (
              <a className="example" key={e.id} href={"#ejemplo/" + e.id}>
                <img
                  src={coverUrl(e.cover)}
                  srcSet={
                    "/" +
                    e.cover +
                    "-small.webp 720w, " +
                    coverUrl(e.cover) +
                    " 1100w"
                  }
                  sizes="(max-width: 760px) 92vw, 42vw"
                  alt=""
                  width="1100"
                  height="238"
                  loading="lazy"
                  decoding="async"
                />
                <div className="formatLabel">
                  <Icon />
                  {formats[e.format]}
                </div>
                <div className="exampleInfo">
                  <h3>{e.title}</h3>
                  <span>
                    <Gamepad2 />
                    {e.game}
                  </span>
                  <span>
                    <Users />
                    {e.players.length}
                  </span>
                </div>
                <ArrowUpRight aria-hidden="true" />
              </a>
            );
          })}
      </div>
    </section>
  );
}
