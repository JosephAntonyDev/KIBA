import { Medal } from "lucide-react";
import { EmptyState } from "../shared/EmptyState";
import { gameFor } from "../games/library";
import type { Competition } from "./model";
export function History({ events }: { events: Competition[] }) {
  const awards = events
    .flatMap((e) => e.awards.map((a, i) => ({ ...a, e, i })))
    .sort((a, b) => b.at - a.at);
  return (
    <>
      <h2>Historial de ganadores</h2>
      {!awards.length && (
        <EmptyState
          icon={Medal}
          title="Aún no hay ganadores"
          description="Al girar una ruleta o completar un torneo, aquí verás los ganadores y sus premios."
        />
      )}
      {awards.map(({ e, name, prize, at, i }) => (
        <a className="panel history" key={e.id + i} href={"#evento/" + e.id}>
          <div className="line">
            {gameFor(e.game) && (
              <img
                width="52"
                height="52"
                style={{ borderRadius: 12 }}
                src={gameFor(e.game)?.image}
                alt=""
              />
            )}
            <div>
              <small>
                {e.title} · {e.game}
              </small>
              <h3>
                {e.format === "wheel" ? "Giro " + (i + 1) : i + 1 + "º"} ·{" "}
                {name}
              </h3>
            </div>
          </div>
          <div>
            {prize || "Sin premio"}
            <small>{new Date(at).toLocaleString("es-MX")}</small>
          </div>
        </a>
      ))}
    </>
  );
}
