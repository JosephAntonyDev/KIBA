import { Medal } from "lucide-react";
import { gameFor } from "../games/library";
import { splits } from "../raffle/application";
import { dateTime, plural } from "../shared/dates";
import { EmptyState } from "../shared/EmptyState";
import type { Competition } from "./model";
import "../landing/front.css";

type Line = { key: string; title: string; detail: string; at: number };
/** Un reparto de equipos es un solo resultado, no uno por persona. */
function lines(e: Competition): Line[] {
  if (!e.awards.length) return [];
  if (splits(e))
    return [
      {
        key: e.id,
        title: plural(new Set(e.prizes).size, "equipo") + " formados",
        detail: "Reparto de " + plural(e.awards.length, "persona"),
        at: e.awards[0].at,
      },
    ];
  return e.awards.map((a, i) => ({
    key: e.id + i,
    title: a.name,
    detail:
      (e.format === "wheel" ? "Sorteo " + (i + 1) : i + 1 + ".º lugar") +
      (a.prize ? ", " + a.prize : ""),
    at: a.at,
  }));
}
export function History({ events }: { events: Competition[] }) {
  const rows = events
    .flatMap((e) => lines(e).map((line) => ({ ...line, e })))
    .sort((a, b) => b.at - a.at);
  return (
    <main className="wrap">
      <h1>Historial de ganadores</h1>
      {rows.length ? (
        <ol className="resultList historyList">
          {rows.map(({ e, key, title, detail, at }) => (
            <li key={key}>
              <a href={"#evento/" + e.id}>
                <img
                  width="52"
                  height="52"
                  src={gameFor(e.game)?.image ?? "/kiba.svg"}
                  alt=""
                  loading="lazy"
                />
                <div>
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </div>
                <span className="resultClan">
                  <span>{e.title}</span>
                </span>
                <small>{dateTime(at)}</small>
              </a>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState
          icon={Medal}
          title="Aún no hay ganadores"
          description="Cuando termines un sorteo o un torneo, sus ganadores y premios quedarán aquí."
        />
      )}
    </main>
  );
}
