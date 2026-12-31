import { useRef, useState } from "react";
import { Emblem } from "../brand/Emblem";
import { games } from "../games/library";
import { Rank } from "./Rank";
import type { Role } from "./clanApi";
import { coverUrl } from "../events/manage";
import { Back } from "../shared/Action";
import { ZoomImage } from "../shared/ZoomImage";
import { EventRow } from "../landing/EventRow";
import type { Listing } from "../landing/directory";
import { useResource } from "../shared/resource";
import { Failure, Loader } from "../shared/Feedback";
import { EmptyState } from "../shared/EmptyState";
import {
  CalendarDays,
  UserRound,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Swords,
  Shield,
  Gamepad2,
} from "lucide-react";
import "./community.css";

type PublicPlayer = {
  username: string;
  name: string;
  bio: string;
  avatar: string;
  cover: string;
  events: Listing[];
  favorites: string[];
  clans: { id: string; name: string; logo: string; role: Role }[];
  tournaments: {
    total: number;
    titles: number;
    pages: number;
    items: Listing[];
  };
};

function PlayerActivity({ player }: { player: PublicPlayer }) {
  const { username, clans, favorites, tournaments } = player;
  const [page, setPage] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);
  const { data, error, reload } = useResource<PublicPlayer>(
    page === 1 ? null : "/profiles/" + username + "?page=" + page,
  );
  const current = page === 1 ? tournaments : data?.tournaments;
  const changePage = (next: number) => {
    setPage(next);
    heading.current?.scrollIntoView({ block: "start" });
  };
  return (
    <>
      <dl className="playerNumbers">
        <div>
          <dt>
            <Swords />
            Torneos jugados
          </dt>
          <dd>{tournaments.total}</dd>
        </div>
        <div>
          <dt>
            <Trophy />
            Torneos ganados
          </dt>
          <dd>{tournaments.titles}</dd>
        </div>
      </dl>
      <div className="playerGroups">
        <section>
          <h2>
            <Shield />
            Clanes públicos
          </h2>
          {clans.length ? (
            clans.map((clan) => (
              <a key={clan.id} href={"#clan/" + clan.id}>
                <Emblem name={clan.name} logo={clan.logo} size={42} />
                <strong>{clan.name}</strong>
                <Rank role={clan.role} />
              </a>
            ))
          ) : (
            <p>Sin clanes públicos.</p>
          )}
        </section>
        <section>
          <h2>
            <Gamepad2 />
            Juegos favoritos
          </h2>
          {favorites.length ? (
            games
              .filter((g) => favorites.includes(g.id))
              .map((g) => (
                <a key={g.id} href={"#juego/" + g.id}>
                  <img
                    src={g.image}
                    width="42"
                    height="42"
                    alt=""
                    loading="lazy"
                  />
                  <strong>{g.name}</strong>
                  <ChevronRight />
                </a>
              ))
          ) : (
            <p>Aún no ha elegido favoritos.</p>
          )}
        </section>
      </div>
      <section className="playerHistory">
        <h2 ref={heading}>Torneos jugados</h2>
        <p>
          Participaciones públicas de @{username} en torneos en curso y
          finalizados.
        </p>
        {error ? (
          <Failure
            title="No pudimos cargar los torneos"
            error={error}
            retry={reload}
          />
        ) : !current ? (
          <Loader label="Cargando torneos…" />
        ) : current.items.length ? (
          <div className="eventList">
            {current.items.map((item) => (
              <div
                key={item.id}
                className={
                  item.champion?.toLowerCase() === "@" + username
                    ? "playerTitle"
                    : undefined
                }
              >
                <EventRow item={item} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Swords}
            title="Aún no hay participaciones"
            description="Los torneos aparecerán aquí cuando empiecen."
          />
        )}
        {tournaments.pages > 1 && (
          <div className="playerPages">
            <button
              aria-label="Página anterior"
              disabled={page === 1}
              onClick={() => changePage(page - 1)}
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {page} de {tournaments.pages}
            </span>
            <button
              aria-label="Página siguiente"
              disabled={page === tournaments.pages}
              onClick={() => changePage(page + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </section>
    </>
  );
}
export default function PublicProfile({ username }: { username: string }) {
  const { data, error, reload } = useResource<PublicPlayer>(
    "/profiles/" + encodeURIComponent(username),
  );
  return (
    <main className="wrap narrow publicPlayer">
      <Back fallback="#ranking" />
      {error?.status === 404 ? (
        <EmptyState
          icon={UserRound}
          title="Perfil no disponible"
          description="Comprueba el nombre de usuario o vuelve al clan."
        />
      ) : error ? (
        <Failure
          title="No pudimos cargar el perfil"
          error={error}
          retry={reload}
        />
      ) : !data ? (
        <Loader label="Cargando perfil…" />
      ) : (
        <>
          <section className="identity">
            <ZoomImage
              className="profileBanner"
              src={coverUrl(data.cover)}
              title={"Portada de @" + data.username}
            />
            <div className="identityInfo">
              <div className="line">
                <ZoomImage
                  compact
                  className="avatar"
                  src={coverUrl(data.avatar)}
                  title={"Foto de @" + data.username}
                />
                <div>
                  <h1>{data.name}</h1>
                  <small className="username">@{data.username}</small>
                </div>
              </div>
              {data.bio && <p>{data.bio}</p>}
            </div>
          </section>
          {data.tournaments && <PlayerActivity player={data} />}
          <h2>Eventos organizados recientemente</h2>
          {data.events.length ? (
            <div className="eventList">
              {data.events.map((item) => (
                <EventRow key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="Aún no hay eventos públicos"
              description={
                "Aquí aparecerán los torneos y sorteos públicos que organice @" +
                data.username +
                "."
              }
            />
          )}
        </>
      )}
    </main>
  );
}
