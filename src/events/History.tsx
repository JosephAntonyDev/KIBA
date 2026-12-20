import type { Competition } from "./model";
export function History({ events }: { events: Competition[] }) {
  const awards = events
    .flatMap((e) => e.awards.map((a, i) => ({ ...a, e, i })))
    .sort((a, b) => b.at - a.at);
  return (
    <>
      <h2>Historial de ganadores</h2>
      {!awards.length && (
        <p>
          Al girar una ruleta o completar un torneo, aquí verás los ganadores y
          sus premios.
        </p>
      )}
      {awards.map(({ e, name, prize, at, i }) => (
        <a className="panel history" key={e.id + i} href={"#evento/" + e.id}>
          <div>
            <small>
              {e.title} · {e.game}
            </small>
            <h3>
              {e.format === "wheel" ? "Giro " + (i + 1) : i + 1 + "º"} · {name}
            </h3>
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
