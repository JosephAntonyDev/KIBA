import { useEffect, useRef, useState } from "react";
import { Medal, Plus } from "lucide-react";
import { useMyClan, useSession } from "../app/session";
import { Cloth } from "../brand/Cloth";
import { crest } from "../brand/crest";
import { Emblem } from "../brand/Emblem";
import { gameFor, games } from "../games/library";
import { Action } from "../shared/Action";
import { plural } from "../shared/dates";
import { EmptyState } from "../shared/EmptyState";
import { Failure, Loader } from "../shared/Feedback";
import { useResource } from "../shared/resource";
import { seasonName, seasonShort, type Board, type Row } from "./api";
import { Movement, Streak } from "./Marks";
import "./ranking.css";

function Podium({ rows }: { rows: Row[] }) {
  return (
    <ol className="podium" aria-label="Primeros tres lugares">
      {rows.map((row, i) => (
        <li key={row.clan.id} className={"step" + (i + 1)}>
          <a href={"#clan/" + row.clan.id}>
            <Cloth
              name={row.clan.name}
              logo={row.clan.logo}
              delay={[0, 180, 300][i]}
              phase={i * 2.1}
            />
            <span className="podiumFoot">
              <strong>{row.position}</strong>
              <span>
                <b>{row.clan.name}</b>
                {plural(row.points, "punto")}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}
/** Tablilla con el nombre del clan, colgada en orden de rango. */
export function Plate({ row, own = false }: { row: Row; own?: boolean }) {
  const { dye } = crest(row.clan.name);
  return (
    <a
      className={"plate" + (own ? " own" : "")}
      href={"#clan/" + row.clan.id}
      style={
        { "--cloth": dye.cloth, "--mark": dye.mark } as React.CSSProperties
      }
    >
      <strong className="place">
        {row.position}
        <span className="visuallyHidden">.º lugar</span>
      </strong>
      <Movement position={row.position} previous={row.previous} />
      <Emblem name={row.clan.name} logo={row.clan.logo} size={44} />
      <span className="plateName">
        {row.clan.name}
        {own && <small>Mi clan</small>}
      </span>
      <span className="plateFacts">
        <span>{plural(row.tournaments, "torneo")}</span>
        <span>{plural(row.duels, "duelo")}</span>
        <span>{plural(row.players, "persona")}</span>
        <Streak weeks={row.streak} />
      </span>
      <strong className="score">
        {row.points}
        <small>pts</small>
      </strong>
    </a>
  );
}
export function Ranking({
  season = "",
  game = "",
  page = 1,
}: {
  season?: string;
  game?: string;
  page?: number;
}) {
  const { session, account } = useSession();
  const { clan, clans } = useMyClan();
  const selected = gameFor(game);
  const query = new URLSearchParams();
  if (season && season !== "actual") query.set("season", season);
  if (selected) query.set("game", selected.id);
  if (page > 1) query.set("page", String(page));
  if (clans.length)
    query.set(
      "mine",
      clans
        .slice(0, 20)
        .map((c) => c.id)
        .join(","),
    );
  // Con sesión se espera a la cuenta para pedir una sola vez.
  const waiting = session === undefined || (!!session && !account);
  const { data, error, loading, reload } = useResource<Board>(
    waiting ? null : "/ranking?" + query,
  );
  const go = (next: { season?: string; game?: string; page?: number }) =>
    "#ranking/" +
    [
      next.season ?? (season || "actual"),
      next.game ?? (selected?.id || "todos"),
      next.page ?? 1,
    ].join("/");
  const own = data?.mine.find((r) => r.clan.id === clan?.id) ?? data?.mine[0];
  const listed = own && data?.items.some((r) => r.clan.id === own.clan.id);
  const table = useRef<HTMLOListElement>(null);
  const [seen, see] = useState(false);
  // Mi clan se fija abajo solo mientras su tablilla no está a la vista.
  useEffect(() => {
    const plate = table.current?.querySelector(".own");
    see(false);
    if (!plate) return;
    const observer = new IntersectionObserver(([entry]) =>
      see(entry.isIntersecting),
    );
    observer.observe(plate);
    return () => observer.disconnect();
  }, [data]);
  return (
    <main className="wrap ranking">
      <div className="rankingHead">
        <div>
          <h1>Ranking de clanes</h1>
          <p>
            {data
              ? (data.season
                  ? seasonName(data.season.id)
                  : "Todas las temporadas") +
                (selected ? ", " + selected.name : "") +
                ". " +
                plural(data.total, "clan", "clanes") +
                " con resultados."
              : "Torneos públicos terminados."}
          </p>
        </div>
        <div className="rankingFilters">
          <label>
            Temporada
            <select
              value={data?.season?.id ?? (season || "actual")}
              onChange={(e) => (location.hash = go({ season: e.target.value }))}
            >
              {!data && <option value={season || "actual"}>Actual</option>}
              {data?.seasons.map((id) => (
                <option key={id} value={id}>
                  {seasonShort(id)}
                </option>
              ))}
              <option value="todas">Histórico</option>
            </select>
          </label>
          <label>
            Juego
            <select
              value={selected?.id ?? "todos"}
              onChange={(e) => (location.hash = go({ game: e.target.value }))}
            >
              <option value="todos">Todos</option>
              {games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {error && !data ? (
        <Failure
          title="No pudimos cargar el ranking"
          error={error}
          retry={reload}
        />
      ) : loading || !data ? (
        <Loader label="Colgando los estandartes…" />
      ) : !data.total ? (
        <EmptyState
          icon={Medal}
          title="Nadie ha puntuado aquí todavía"
          description={
            "Un clan suma " +
            data.points.tournament +
            " puntos por cada torneo público que termina y " +
            data.points.duel +
            " más por cada duelo jugado. Los sorteos no cuentan."
          }
        >
          <Action
            href={
              selected
                ? "#crear/" + selected.id + (clan ? "/" + clan.id : "")
                : "#crear"
            }
            variant="secondary"
          >
            <Plus />
            Crear torneo
          </Action>
        </EmptyState>
      ) : (
        <>
          {page === 1 && <Podium rows={data.items.slice(0, 3)} />}
          <h2 className="visuallyHidden">Tabla completa</h2>
          <ol className="plates" ref={table}>
            {data.items.map((row) => (
              <li key={row.clan.id}>
                <Plate
                  row={row}
                  own={data.mine.some((m) => m.clan.id === row.clan.id)}
                />
              </li>
            ))}
          </ol>
          {data.pages > 1 && (
            <nav className="pager" aria-label="Páginas del ranking">
              {page > 1 && (
                <Action variant="secondary" href={go({ page: page - 1 })}>
                  Anterior
                </Action>
              )}
              <span>
                Página {page} de {data.pages}
              </span>
              {page < data.pages && (
                <Action variant="secondary" href={go({ page: page + 1 })}>
                  Siguiente
                </Action>
              )}
            </nav>
          )}
          <details className="rules">
            <summary>Cómo se calculan los puntos</summary>
            <p>
              Cada torneo público terminado da {data.points.tournament} puntos
              al clan que lo organiza y cada duelo jugado suma{" "}
              {data.points.duel}. Si hay empate, va primero quien terminó más
              torneos, después quien reunió a más personas distintas y por
              último quien llegó antes a esa cifra. La racha cuenta semanas
              seguidas con al menos un torneo terminado. Las temporadas duran
              tres meses.
            </p>
          </details>
        </>
      )}
      {data && (
        <aside
          className={"mine" + (seen ? " seen" : "")}
          aria-label="Mi clan en el ranking"
        >
          {own ? (
            <>
              <Plate row={own} own />
              {!listed && (
                <a
                  className="jump"
                  href={go({ page: Math.ceil(own.position / 20) })}
                >
                  Ver en la tabla
                </a>
              )}
            </>
          ) : clan ? (
            <p>
              <Emblem name={clan.name} logo={clan.logo} size={36} />
              <span>
                <strong>{clan.name}</strong> aún no puntúa con estos filtros.
                Termina un torneo público para entrar.
              </span>
              <Action
                href={"#crear/" + (selected?.id ?? "clan") + "/" + clan.id}
                variant="secondary"
              >
                Crear torneo
              </Action>
            </p>
          ) : (
            <p>
              <span className="emblem blank" aria-hidden="true" />
              <span>
                {session
                  ? "Crea un clan o únete a uno para ver aquí su lugar."
                  : "Entra para ver aquí el lugar de tu clan."}
              </span>
              <Action href="#clanes" variant="secondary">
                {session ? "Ir a mis clanes" : "Entrar"}
              </Action>
            </p>
          )}
        </aside>
      )}
    </main>
  );
}
