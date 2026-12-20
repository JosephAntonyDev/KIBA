import { useState, useEffect } from "react";
import { Radio, ArrowLeft, Plus } from "lucide-react";
import type { Competition } from "../events/model";
import { Banner } from "../events/Banner";
import { Face } from "../events/Participants";
import { Wheel } from "../raffle/Wheel";
import { Board } from "../tournament/Board";
import { Action } from "../shared/Action";
import type { Subscribe, LiveState } from "./ports";

const labels = {
  live: "En vivo",
  connecting: "Conectando…",
  offline: "Reconectando…",
  unavailable: "Enlace inactivo",
};
export function Spectator({
  token,
  subscribe,
  roster,
  example,
}: {
  token: string;
  subscribe?: Subscribe;
  example?: Competition;
  roster: boolean;
}) {
  const [event, show] = useState<Competition | undefined>(example);
  const [state, set] = useState<LiveState>("connecting");
  useEffect(() => subscribe?.(token, show, set), [token, subscribe]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [roster]);
  const back = (example ? "#ejemplo/" : "#ver/") + token;
  const participants = back + "/participantes";
  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="brand" href="#portada">
            <img src="/kiba.svg" alt="" />
            KIBA
          </a>
          <Action variant="secondary" href="#crear">
            <Plus />
            Crear evento
          </Action>
        </div>
      </header>
      <main className="wrap arena spectator">
        {state === "unavailable" ? (
          <section className="panel">
            <h2>Enlace no disponible</h2>
            <p>
              El enlace es incorrecto, se desactivó o el evento ya no existe.
              Pide al organizador un enlace nuevo.
            </p>
          </section>
        ) : (
          <>
            <div className="liveRow">
              {example ? (
                <a className="action secondary" href="#explorar">
                  <ArrowLeft />
                  Ver ejemplos
                </a>
              ) : (
                <span className={state} role="status">
                  <Radio />
                  {labels[state]}
                </span>
              )}
              {example ? "Evento de ejemplo" : "Modo espectador"}
            </div>
            {event &&
              (roster ? (
                <>
                  <Action variant="secondary" href={back}>
                    <ArrowLeft />
                    Volver al evento
                  </Action>
                  <h2>{event.title}</h2>
                  <p>{event.players.length} participantes</p>
                  <div className="people">
                    {event.players.map((name) => (
                      <article key={name}>
                        <Face name={name} />
                        {name}
                      </article>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <Banner event={event} participants={participants} />
                  {event.format === "wheel" ? (
                    <Wheel
                      event={event}
                      participants={participants}
                      audible={false}
                      example={!!example}
                    />
                  ) : (
                    <Board event={event} audible={false} example={!!example} />
                  )}
                </>
              ))}
          </>
        )}
      </main>
    </>
  );
}
