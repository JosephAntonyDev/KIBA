import { Gamepad2, Medal, Plus } from "lucide-react";
import { useMyClan } from "../app/session";
import { Showcase } from "../landing/Showcase";
import type { Board } from "../ranking/api";
import { Plate } from "../ranking/Ranking";
import { Action, Back } from "../shared/Action";
import { plural } from "../shared/dates";
import { EmptyState } from "../shared/EmptyState";
import { Failure, Loader } from "../shared/Feedback";
import { useResource } from "../shared/resource";
import { ambienceStyle } from "./ambience";
import { Favorite } from "./Games";
import { gameFor } from "./library";
import "./games.css";

export function GamePage({ id }: { id: string }) {
  const game = gameFor(id);
  const { clans } = useMyClan();
  const { data, error, reload } = useResource<Board>(
    game ? "/ranking?game=" + game.id : null,
  );
  if (!game)
    return (
      <main className="wrap">
        <EmptyState
          icon={Gamepad2}
          title="Ese juego no está en KIBA"
          description="Revisa el enlace o elige otro juego del catálogo."
        >
          <Action href="#juegos" variant="secondary">
            Ver juegos
          </Action>
        </EmptyState>
      </main>
    );
  return (
    <main className="gamePage" style={ambienceStyle(game.id)}>
      <section className="gameHero">
        <div className="wrap">
          <Back fallback="#juegos" />
          <img src={game.image} alt="" width="440" height="440" />
          <div className="gameTitle">
            <p>{game.genre}</p>
            <h1>{game.name}</h1>
            <div className="line">
              <Action href={"#crear/" + game.id}>
                <Plus />
                Crear evento
              </Action>
              <Favorite game={game} />
            </div>
          </div>
        </div>
      </section>
      <div className="wrap">
        <section className="gameClans" aria-labelledby="bestTitle">
          <div className="spread">
            <h2 id="bestTitle">Mejores clanes</h2>
            {!!data && data.total > 5 && (
              <Action
                variant="secondary"
                href={"#ranking/actual/" + game.id + "/1"}
              >
                Ver {plural(data.total, "clan", "clanes")}
              </Action>
            )}
          </div>
          {error && !data ? (
            <Failure
              title="No pudimos cargar los clanes"
              error={error}
              retry={reload}
            />
          ) : !data ? (
            <Loader label="Buscando clanes…" />
          ) : data.total ? (
            <ol className="plates">
              {data.items.slice(0, 5).map((row) => (
                <li key={row.clan.id}>
                  <Plate
                    row={row}
                    own={clans.some((c) => c.id === row.clan.id)}
                  />
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState
              icon={Medal}
              title="Sin clanes esta temporada"
              description={
                "Ningún clan ha terminado un torneo público de " +
                game.name +
                " en estos tres meses."
              }
            />
          )}
        </section>
        <Showcase filter="todos" game={game.id} />
      </div>
    </main>
  );
}
