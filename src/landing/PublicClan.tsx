import { useState, useEffect } from "react";
import { ArrowLeft, Users, ChevronDown } from "lucide-react";
import { apiBase } from "../shared/http";
import { Action } from "../shared/Action";
import { coverUrl } from "../events/manage";
import { Face } from "../events/Participants";
import { Showcase } from "./Showcase";
import "./publicClan.css";
type Profile = { name: string; logo: string; cover: string; members: string[] };
export function PublicClan({ id, filter }: { id: string; filter: string }) {
  const [clan, set] = useState<Profile>();
  const [error, warn] = useState("");
  const [expanded, toggle] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    const controller = new AbortController();
    async function load() {
      if (!/^[\da-f-]{36}$/i.test(id)) return warn("Clan no disponible");
      const response = await fetch(apiBase + "/public/clans/" + id, {
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(15000),
        ]),
      });
      if (response.status === 404) return warn("Clan no disponible");
      if (!response.ok) throw Error();
      set(await response.json());
    }
    load().catch(() => {
      if (!controller.signal.aborted) warn("No se pudo cargar el clan");
    });
    return () => controller.abort();
  }, [id]);
  return (
    <div className="publicClan">
      <div className="wrap">
        <Action variant="secondary" href="#explorar">
          <ArrowLeft />
          Explorar eventos
        </Action>
        {error ? (
          <section className="panel">
            <h2>{error}</h2>
            {error === "Clan no disponible" ? (
              <p>El clan no existe o ya no tiene eventos públicos.</p>
            ) : (
              <Action onClick={() => location.reload()}>Reintentar</Action>
            )}
          </section>
        ) : !clan ? (
          <p role="status">Cargando clan…</p>
        ) : (
          <>
            <section
              className="clanHero"
              style={{
                backgroundImage:
                  "linear-gradient(0deg,#07080df5,transparent 80%),url(" +
                  coverUrl(clan.cover) +
                  ")",
              }}
            >
              <img src={coverUrl(clan.logo)} alt={"Logo de " + clan.name} />
              <div>
                <small>Clan</small>
                <h1>{clan.name}</h1>
              </div>
            </section>
            <section className="clanMembers">
              <div className="spread">
                <h3>
                  <Users />
                  {clan.members.length}{" "}
                  {clan.members.length === 1 ? "integrante" : "integrantes"}
                </h3>
                {clan.members.length > 6 && (
                  <button
                    aria-expanded={expanded}
                    onClick={() => toggle(!expanded)}
                  >
                    {expanded ? "Ver menos" : "Ver todos"}
                    <ChevronDown />
                  </button>
                )}
              </div>
              <ul>
                {clan.members.slice(0, expanded ? undefined : 6).map((name) => (
                  <li key={name}>
                    <Face name={name} />
                    {name}
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
      {clan && <Showcase clanId={id} filter={filter} />}
    </div>
  );
}
