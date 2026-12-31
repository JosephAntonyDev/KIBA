import { useCallback, useEffect, useState } from "react";
import { Link2Off, Radio } from "lucide-react";
import { Portrait } from "../community/Portrait";
import { Banner } from "../events/Banner";
import type { Competition } from "../events/model";
import { Raffle } from "../raffle/Raffle";
import type { DrawEntry } from "../raffle/verify";
import { Action, Back } from "../shared/Action";
import { plural } from "../shared/dates";
import { EmptyState } from "../shared/EmptyState";
import { Loader } from "../shared/Feedback";
import { publicGet } from "../shared/resource";
import { complete } from "../shared/ui";
import { Board } from "../tournament/Board";
import type { LiveState } from "./ports";
import { subscribe } from "./stream";
import "../events/participants.css";
import "./sharing.css";

const labels = {
  live: "En vivo",
  connecting: "Conectando…",
  offline: "Reconectando…",
  unavailable: "Enlace inactivo",
};
export function Spectator({
  token,
  roster,
}: {
  token: string;
  roster: boolean;
}) {
  const [event, show] = useState<Competition | undefined>();
  const [state, set] = useState<LiveState>("connecting");
  useEffect(() => subscribe(token, show, set), [token]);
  const log = useCallback(
    () => publicGet<DrawEntry[]>("/" + token + "/draws"),
    [token],
  );
  const back = "#ver/" + token;
  // Un evento terminado ya no está en vivo: su ficha dice cómo acabó.
  const over = !!event && complete(event);
  if (state === "unavailable")
    return (
      <main className="wrap">
        <EmptyState
          icon={Link2Off}
          title="Este enlace ya no funciona"
          description="Está incompleto, se desactivó o el evento se eliminó. Pide un enlace nuevo a quien organiza."
        >
          <Action href="#explorar" variant="secondary">
            Ver eventos públicos
          </Action>
        </EmptyState>
      </main>
    );
  return (
    <main className="wrap arena spectator">
      {!over && (
        <p className={"liveRow " + state} role="status">
          <Radio />
          {labels[state]}
        </p>
      )}
      {!event ? (
        <Loader label="Abriendo el evento…" />
      ) : roster ? (
        <>
          <Back fallback={back} />
          <h1>{event.title}</h1>
          <p>{plural(event.players.length, "participante")}</p>
          <ul className="people">
            {event.players.map((name) => (
              <li key={name}>
                <Portrait name={name} />
                <strong>{name}</strong>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <Banner event={event} participants={back + "/participantes"} />
          {event.format === "wheel" ? (
            <Raffle event={event} log={log} audible={false} />
          ) : (
            <Board event={event} audible={false} />
          )}
        </>
      )}
    </main>
  );
}
