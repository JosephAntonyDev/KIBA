import { useEffect } from "react";
import { ArrowRight, CalendarDays, Plus, Trophy } from "lucide-react";
import { Cloth } from "../brand/Cloth";
import { crest } from "../brand/crest";
import { Emblem } from "../brand/Emblem";
import { gameFor } from "../games/library";
import type { Row, Summary } from "../ranking/api";
import { seasonName } from "../ranking/api";
import { Streak } from "../ranking/Marks";
import { Action } from "../shared/Action";
import { ago, dateTime, monthName, plural } from "../shared/dates";
import { EmptyState } from "../shared/EmptyState";
import { Failure } from "../shared/Feedback";
import { useResource } from "../shared/resource";
import type { Listing } from "./directory";
import { Guide } from "./Guide";
import "./front.css";

// El primer lugar cuelga al centro y más abajo que los demás.
const spots = [
  { rank: 4, delay: 420 },
  { rank: 2, delay: 160 },
  { rank: 1, delay: 0 },
  { rank: 3, delay: 260 },
  { rank: 5, delay: 540 },
];
function Banners({ leaders }: { leaders?: Row[] }) {
  return (
    <div className="pole">
      {spots.map(({ rank, delay }) => {
        const row = leaders?.[rank - 1];
        const shared = {
          className: "hanging rank" + rank,
          style: { gridColumn: spots.findIndex((s) => s.rank === rank) + 1 },
        };
        if (!leaders) return <span key={rank} {...shared} />;
        if (!row)
          return (
            <span key={rank} {...shared} aria-hidden="true">
              {rank === 1 ? (
                <Cloth name="" house delay={delay} />
              ) : (
                <Cloth name="" delay={delay} phase={rank * 1.7} />
              )}
            </span>
          );
        return (
          <a key={rank} {...shared} href={"#clan/" + row.clan.id}>
            <Cloth
              name={row.clan.name}
              logo={row.clan.logo}
              delay={delay}
              phase={rank * 1.7}
            />
            <span className="visuallyHidden">
              {rank}.º lugar: {row.clan.name}, {plural(row.points, "punto")}
            </span>
          </a>
        );
      })}
    </div>
  );
}
function Leader({ row, season }: { row: Row; season: string }) {
  const { dye } = crest(row.clan.name);
  return (
    <a
      className="leaderCard"
      href={"#clan/" + row.clan.id}
      style={
        {
          "--cloth": dye.cloth,
          "--mark": dye.mark,
          "--deep": dye.deep,
        } as React.CSSProperties
      }
    >
      <Emblem name={row.clan.name} logo={row.clan.logo} size={148} />
      <div>
        <p>Va primero en la {season.toLowerCase()}</p>
        <h2>{row.clan.name}</h2>
        <ul>
          <li>{plural(row.points, "punto")}</li>
          <li>{plural(row.tournaments, "torneo")}</li>
          <li>{plural(row.duels, "duelo")}</li>
          {row.streak > 0 && (
            <li>
              <Streak weeks={row.streak} />
            </li>
          )}
        </ul>
      </div>
    </a>
  );
}
function Next({ event }: { event: Listing | null }) {
  if (!event)
    return (
      <section className="next" aria-labelledby="nextTitle">
        <h2 id="nextTitle">Próximo torneo</h2>
        <EmptyState
          icon={CalendarDays}
          title="Nadie ha convocado todavía"
          description="Publica un torneo con fecha y aparecerá aquí para todos."
        >
          <Action href="#crear" variant="secondary">
            <Plus />
            Convocar torneo
          </Action>
        </EmptyState>
      </section>
    );
  const at = event.startsAt;
  return (
    <section className="next" aria-labelledby="nextTitle">
      <h2 id="nextTitle">Próximo torneo</h2>
      <div className="call">
        <time
          className="dateBlock"
          dateTime={at ? new Date(at).toISOString() : undefined}
        >
          {at ? (
            <>
              <strong>{new Date(at).getDate()}</strong>
              {monthName(at)}
            </>
          ) : (
            <>
              <CalendarDays />
              Sin fecha
            </>
          )}
        </time>
        <div>
          <h3>{event.title}</h3>
          <p>
            {gameFor(event.game)?.name ?? event.game},{" "}
            {plural(event.playerCount, "participante")}
            {at ? ". " + dateTime(at) : ""}
          </p>
          {event.clan && (
            <a className="hosted" href={"#clan/" + event.clan.id}>
              <Emblem name={event.clan.name} logo={event.clan.logo} size={28} />
              Organiza {event.clan.name}
            </a>
          )}
        </div>
      </div>
      <Action variant="secondary" href={"#ver/" + event.id}>
        Ver torneo
        <ArrowRight />
      </Action>
    </section>
  );
}
function Results({ items }: { items: Listing[] }) {
  return (
    <ol className="resultList">
      {items.map((e) => (
        <li key={e.id}>
          <a href={"#ver/" + e.id}>
            <img
              src={gameFor(e.game)?.image ?? "/kiba.svg"}
              alt=""
              width="52"
              height="52"
              loading="lazy"
            />
            <div>
              <strong>{e.champion ?? e.title}</strong>
              <small>
                {e.champion
                  ? "Ganó " + e.title
                  : "Sorteo completado, " +
                    plural(e.playerCount, "participante")}
              </small>
            </div>
            {e.clan && (
              <span className="resultClan">
                <Emblem name={e.clan.name} logo={e.clan.logo} size={30} />
                <span>{e.clan.name}</span>
              </span>
            )}
            {e.finishedAt && <small>{ago(e.finishedAt)}</small>}
          </a>
        </li>
      ))}
    </ol>
  );
}
export function Front({ guide }: { guide: boolean }) {
  const { data, error, reload } = useResource<Summary>("/summary");
  useEffect(() => {
    if (!guide) return;
    const title = document.getElementById("guideTitle");
    title?.scrollIntoView({ block: "start" });
    title?.focus({ preventScroll: true });
  }, [guide, !!data]);
  const leader = data?.leaders[0];
  return (
    <main className="front">
      <section className="muster">
        <Banners leaders={data?.leaders ?? (error ? [] : undefined)} />
        <div className="wrap">
          <div className="pitch">
            <h1>Iza el estandarte de tu clan</h1>
            <p>
              Organiza torneos y sorteos para hasta 50 personas. Cada torneo
              público que termina hace subir a tu clan en el ranking.
            </p>
            <div className="pitchActions">
              <Action href="#crear">
                <Plus />
                Crear evento
              </Action>
              <Action variant="secondary" href="#explorar/torneos">
                Ver torneos
              </Action>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap frontBody">
        {error && !data ? (
          <Failure
            title="No pudimos cargar el resumen"
            error={error}
            retry={reload}
          />
        ) : (
          data && (
            <>
              <div className="briefing">
                {leader ? (
                  <Leader row={leader} season={seasonName(data.season.id)} />
                ) : (
                  <section className="leaderless">
                    <EmptyState
                      icon={Trophy}
                      title="El primer lugar está libre"
                      description="Aún no termina ningún torneo público de clan esta temporada. El primero que lo haga abre el ranking."
                    >
                      <Action href="#clanes" variant="secondary">
                        Ir a mis clanes
                      </Action>
                    </EmptyState>
                  </section>
                )}
                <Next event={data.next} />
              </div>
              {data.live.length > 0 && (
                <section aria-labelledby="liveTitle">
                  <h2 id="liveTitle">Se está jugando ahora</h2>
                  <ul className="liveList">
                    {data.live.map((e) => (
                      <li key={e.id}>
                        <a href={"#ver/" + e.id}>
                          <span className="liveDot" aria-hidden="true" />
                          <strong>{e.title}</strong>
                          <small>
                            {gameFor(e.game)?.name ?? e.game}
                            {e.clan ? ", de " + e.clan.name : ""}
                          </small>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <section aria-labelledby="resultsTitle">
                <div className="spread">
                  <h2 id="resultsTitle">Últimos resultados</h2>
                  <Action variant="secondary" href="#explorar">
                    Ver eventos
                  </Action>
                </div>
                {data.results.length ? (
                  <Results items={data.results} />
                ) : (
                  <EmptyState
                    icon={Trophy}
                    title="Todavía no hay resultados"
                    description="Cuando termine un torneo o sorteo público, su ganador aparecerá aquí."
                  />
                )}
              </section>
            </>
          )
        )}
        <Guide />
      </div>
    </main>
  );
}
