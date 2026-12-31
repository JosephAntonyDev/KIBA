import { useState, useEffect, useRef, type ReactNode } from "react";
import { useSession } from "../../app/session";
import type { Competition, Editor } from "../../events/model";
import type { Snapshot } from "../../shared/snapshot";
import type { Game } from "../domain";
import { heroes } from "./catalog";
import { Picker } from "./Picker";
const nameOf = (id: string) => heroes.find((h) => h.id === id)?.name ?? id;
export function HeroPlayer({ name, id }: { name: string; id: string }) {
  return (
    <span className="heroPlayer">
      <img src={"/heroes/" + id + ".webp"} alt="" />
      <span>
        {name}
        <small>{nameOf(id)}</small>
      </span>
    </span>
  );
}

export function HeroInfo({
  event,
  owner,
}: {
  event: Competition;
  owner: boolean;
}) {
  const { account, stores } = useSession();
  const sync = useRef(account?.syncEvent);
  sync.current = account?.syncEvent;
  const live = owner && !event.awards.length;
  useEffect(() => {
    if (!live || !stores) return;
    let stale = false,
      busy = false;
    async function refresh() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const row = await stores!.http<Snapshot<Competition>>(
          "/events/" + event.id,
        );
        if (!stale) sync.current?.(row);
      } catch {
        /* La siguiente consulta vuelve a sincronizar el duelo. */
      } finally {
        busy = false;
      }
    }
    const timer = setInterval(refresh, 6000);
    window.addEventListener("focus", refresh);
    return () => {
      stale = true;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [stores, event.id, live]);
  return (
    <div className="heroMatch">
      <h3>Héroes aleatorios</h3>
      {!!event.heroBans?.length && (
        <details>
          <summary>Bloqueos del torneo · {event.heroBans.length}</summary>
          {event.heroBans.map(nameOf).join(", ")}
        </details>
      )}
      {!owner && !account && !event.awards.length && (
        <small>Inicia sesión con tu @usuario para bloquear héroes.</small>
      )}
    </div>
  );
}

export function HeroDuel({
  participant,
  onConfirmed,
  event,
  game,
  save,
  children,
}: {
  event: Pick<Competition, "id" | "heroBans" | "heroDuels">;
  participant?: "a" | "b";
  onConfirmed?: () => Promise<void>;
  game: Game;
  save?: Editor["save"];
  children: ReactNode;
}) {
  const { account, stores } = useSession();
  const [side, select] = useState<"a" | "b">();
  const duel = event.heroDuels?.[game.id];
  const sides = ["a", "b"] as const;
  return (
    <div className="heroMatch">
      {children}
      {!game.winner && !duel?.picks && (
        <div className="heroActions">
          {sides.map((key) => {
            const mine = participant
              ? participant === key
              : account?.user.username &&
                game[key].toLowerCase() === "@" + account.user.username;
            return !duel?.[key] && (save || mine) ? (
              <button key={key} type="button" onClick={() => select(key)}>
                {participant === key
                  ? "Mis bloqueos"
                  : "Bloquear · " + game[key]}
              </button>
            ) : (
              <small key={key}>
                {game[key]} · {duel?.[key] ? "Listo" : "Pendiente"}
              </small>
            );
          })}
        </div>
      )}
      {duel && (
        <details>
          <summary>Bloqueos del duelo</summary>
          {sides.map((key) => (
            <p key={key}>
              {game[key]} ·{" "}
              {duel[key]?.map(nameOf).join(", ") ||
                (duel[key] ? "Sin bloqueos" : "Pendiente")}
            </p>
          ))}
        </details>
      )}
      {side && !duel?.[side] && (
        <Picker
          title={"Bloqueos de " + game[side]}
          excluded={event.heroBans ?? []}
          close={() => select(undefined)}
          apply={async (bans) => {
            const input = {
              matchId: game.id,
              a: game.a,
              b: game.b,
              side,
              bans,
            };
            if (save) {
              if (!(await save({ kind: "hero-bans", input })))
                throw Error(
                  "No se pudieron guardar los bloqueos. Inténtalo de nuevo.",
                );
            } else if (stores)
              await stores.http(
                "/events/" + event.id + "/hero-bans",
                "POST",
                input,
              );
            else throw Error("Inicia sesión para confirmar.");
            await onConfirmed?.();
          }}
        />
      )}
    </div>
  );
}
