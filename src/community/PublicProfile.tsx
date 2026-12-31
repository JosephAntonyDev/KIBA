import { UserRound } from "lucide-react";
import { coverUrl } from "../events/manage";
import { Back } from "../shared/Action";
import { ZoomImage } from "../shared/ZoomImage";
import { useResource } from "../shared/resource";
import { Failure, Loader } from "../shared/Feedback";
import { EmptyState } from "../shared/EmptyState";
import { PlayerActivity, type PublicPlayer } from "./PlayerActivity";
import "./community.css";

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
          <PlayerActivity player={data} />
        </>
      )}
    </main>
  );
}
