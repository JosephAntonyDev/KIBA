import { coverUrl } from "../events/manage";
import { Back } from "../shared/Action";
import { ZoomImage } from "../shared/ZoomImage";
import { EventRow } from "../landing/EventRow";
import type { Listing } from "../landing/directory";
import { useResource } from "../shared/resource";
import { Failure, Loader } from "../shared/Feedback";
import { EmptyState } from "../shared/EmptyState";
import { CalendarDays, UserRound } from "lucide-react";
import "./community.css";

type PublicPlayer = {
  username: string;
  name: string;
  bio: string;
  avatar: string;
  cover: string;
  events: Listing[];
};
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
          <h2>Eventos públicos recientes</h2>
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
