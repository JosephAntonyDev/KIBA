import { Cloth } from "../brand/Cloth";
import { ExportResults } from "../events/ExportResults";
import type { Competition } from "../events/model";
import { complete } from "./ui";
import "./results.css";

/** Lugares y premios de un torneo. Los sorteos tienen su propia vista. */
export function Results({ event: e }: { event: Competition }) {
  const [champion] = e.awards;
  const done = complete(e);
  return (
    <section className="results" aria-live="polite">
      {champion && (
        <div className="winnerReveal">
          <Cloth name={champion.name} delay={0} />
          <div>
            <p>Ganó el torneo</p>
            <h2>{champion.name}</h2>
            {champion.prize && <strong>{champion.prize}</strong>}
            {done && <ExportResults event={e} />}
          </div>
        </div>
      )}
      <div>
        <h2>{done ? "Podio" : "Lugares y premios"}</h2>
        <ol className="prizes">
          {e.prizes.map((prize, i) => (
            <li key={i} className={e.awards[i] ? "won" : ""}>
              <span className="ticket">{i + 1}</span>
              <div>
                <strong>{e.awards[i]?.name ?? "Por definir"}</strong>
                <small>{prize || "Sin premio"}</small>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
