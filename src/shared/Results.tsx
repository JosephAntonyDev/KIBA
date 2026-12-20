import { ExportResults } from "../events/ExportResults";
import { Trophy, Gift, Medal, Crown } from "lucide-react";
import type { Competition } from "../events/model";
import { complete } from "./ui";
export function Results({ event: e }: { event: Competition }) {
  const wheel = e.format === "wheel";
  const done = complete(e);
  const awards = e.awards;
  const spotlight = wheel ? awards.at(-1) : awards[0];
  return (
    <section className="results" aria-live="polite">
      {spotlight && (
        <div className="reveal" key={awards.length}>
          <div className="crest">{wheel ? <Gift /> : <Trophy />}</div>
          <b>
            {wheel
              ? done
                ? "Sorteo completado"
                : "Ganador del giro " + awards.length
              : "Campeón del torneo"}
          </b>
          <h2>{spotlight.name}</h2>
          {spotlight.prize && <strong>{spotlight.prize}</strong>}
          {wheel && done && awards.length > 1 && (
            <small>
              Último giro · {awards.length} de {awards.length}
            </small>
          )}
        </div>
      )}
      {done && <ExportResults event={e} />}
      <div className="prizeList">
        <div className="spread">
          <h3>
            {wheel
              ? done
                ? "Ganadores"
                : "Premios y ganadores"
              : done
                ? "Podio"
                : "Lugares y premios"}
          </h3>
          <small>
            {awards.length} / {e.prizes.length}
          </small>
        </div>
        {e.prizes.map((p, i) => {
          const a = awards[i];
          const Icon = wheel ? Gift : i === 0 ? Crown : Medal;
          return (
            <div
              key={i}
              className={
                "award " + (a ? "awarded" : "") + (wheel ? " draw" : "")
              }
            >
              <span>{wheel ? "#" + (i + 1) : i + 1 + "º"}</span>
              <div>
                <strong>
                  {a?.name ?? (wheel ? "Por sortear" : "Por definir")}
                </strong>
                <small>{p || "Sin premio"}</small>
              </div>
              <Icon />
            </div>
          );
        })}
      </div>
    </section>
  );
}
