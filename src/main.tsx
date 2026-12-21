import { Footer } from "./landing/Footer";
import { Notifications } from "./community/Notifications";
import { invitations } from "./community/invitations";
import { ChooseUsername } from "./community/Username";
import { Landing } from "./landing/Landing";
import { EventClan } from "./events/EventClan";
import { Edit } from "./events/Edit";
import { coverUrl } from "./events/manage";
import { Pencil } from "lucide-react";
import { Participants } from "./events/Participants";
import { Banner } from "./events/Banner";
import { Share } from "./sharing/Share";
import { Spectator } from "./sharing/Spectator";
import { eventLinks } from "./sharing/api";
import { subscribe } from "./sharing/stream";
import { Profile } from "./community/Profile";
import { Clans } from "./community/Clans";

import { firebase } from "./auth/firebase";
import { Gate, Loading } from "./auth/Gate";
import type { Session } from "./auth/ports";
import { apiClient, apiBase } from "./shared/http";
import { eventApi } from "./events/api";
import { communityApi } from "./community/api";
import { useWorkspace } from "./workspace/useWorkspace";
import { useMemo } from "react";
import type { Command } from "./events/repository";
import { Catalog } from "./games/Catalog";
import { SoundButton } from "./shared/SoundButton";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Header } from "./shared/Header";
import { Back } from "./shared/ui";
import { Home } from "./events/Home";
import { Create } from "./events/Create";
import { History } from "./events/History";
import { Board } from "./tournament/Board";
import { Wheel } from "./raffle/Wheel";
import "@fontsource-variable/inter/index.css";
import "@fontsource/barlow-condensed/latin-900-italic.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./shared/base.css";
import "./events/home.css";
import "./shared/detail.css";
import "./shared/layout.css";
import "./shared/menu.css";
import "./games/catalog.css";
import "./community/community.css";
import "./events/create.css";
import "./shared/results.css";
import "./raffle/wheel.css";
import "./events/participants.css";
import "./shared/action.css";
import { Action } from "./shared/Action";
function App({ session, route }: { session: Session; route: string }) {
  const stores = useMemo(() => {
    const http = apiClient(session, apiBase);
    return {
      events: eventApi(http),
      community: communityApi(http),
      invites: invitations(http),
      links: (id: string) => eventLinks(http, id),
    };
  }, [session]);
  const workspace = useWorkspace(stores);
  const [logoutError, setLogoutError] = useState("");
  async function logout() {
    try {
      await firebase.logout();
      location.hash = "portada";
    } catch {
      setLogoutError("No se pudo cerrar la sesión. Intenta de nuevo.");
    }
  }
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);
  if (!workspace.user)
    return <Loading error={logoutError || workspace.error} logout={logout} />;
  const { user, events, update, busy } = workspace;
  const account = { user, update };
  const error = workspace.error || logoutError;
  if (!user.username)
    return (
      <ChooseUsername {...account} logout={logout} busy={busy} error={error} />
    );
  const [page = "inicio", id, clanId] = route.slice(1).split("/");
  const e = ["evento", "editar", "participantes"].includes(page)
    ? events.find((e) => e.id === id)
    : undefined;
  const clan =
    e &&
    user.clans.find((c) => (e.clanId ? c.id === e.clanId : c.name === e.clan));
  const save = (command: Command) => workspace.save(id, command);
  return (
    <div
      className={page === "inicio" ? "pageWithFooter" : undefined}
      style={
        {
          "--profile-cover": "url(" + coverUrl(user.banner ?? "ronin") + ")",
        } as React.CSSProperties
      }
    >
      <Notifications
        api={stores.invites}
        token={page === "clanes" ? id : undefined}
        refresh={workspace.refreshClans}
      >
        <Header
          key={"nav" + route}
          avatar={user.avatar}
          username={user.username}
          logout={logout}
          page={
            e
              ? e.format === "wheel"
                ? "sorteos"
                : "torneos"
              : page || "inicio"
          }
        />
        {error ? (
          <div className="syncNotice" role="alert">
            {error}
            <button onClick={() => location.reload()}>Actualizar</button>
            <button
              aria-label="Cerrar aviso"
              onClick={() => {
                workspace.dismiss();
                setLogoutError("");
              }}
            >
              ×
            </button>
          </div>
        ) : (
          busy && (
            <div className="syncNotice" role="status">
              Guardando…
            </div>
          )
        )}
        <main inert={busy} className={e ? "wrap arena" : "wrap"} key={route}>
          {page === "ajustes" ? (
            <>
              <Back />
              <h2>Ajustes</h2>
              <section className="panel">
                <div className="spread">
                  <div>
                    <h3>Sonido</h3>
                    <small>Ruleta, duelos y ganadores</small>
                  </div>
                  <SoundButton {...account} />
                </div>
              </section>
              <section className="panel">
                <h3>Mi cuenta</h3>
                <small>{session.email}</small>
                <Action variant="secondary" onClick={logout}>
                  Cerrar sesión
                </Action>
              </section>
            </>
          ) : page === "juegos" ? (
            <Catalog {...account} />
          ) : page === "clanes" ? (
            <Clans
              api={stores.invites}
              refresh={workspace.refreshClans}
              user={user}
              saveClan={workspace.saveClan}
            />
          ) : page === "perfil" ? (
            <Profile {...account} events={events} />
          ) : page === "crear" ? (
            <Create
              save={workspace.create}
              clans={user.clans.filter((c) => !c.joined)}
              initial={id}
              clanId={clanId}
            />
          ) : page === "historial" ? (
            <History events={events} />
          ) : e && page === "editar" ? (
            <Edit event={e} save={save} remove={() => workspace.remove(id)} />
          ) : e && page === "participantes" ? (
            <Participants event={e} save={save} />
          ) : e ? (
            <>
              <div className="spread eventControls">
                <Back />
                {e.owned && (
                  <div className="shareControls">
                    <Action
                      variant="secondary"
                      aria-label="Editar evento"
                      href={"#editar/" + e.id}
                    >
                      <Pencil />
                      Editar evento
                    </Action>
                    <Share
                      listed={e.visibility === "public"}
                      links={stores.links(e.id)}
                      title={e.title}
                    />
                  </div>
                )}
              </div>
              <Banner
                event={clan ? { ...e, clan: clan.name } : e}
                participants={"#participantes/" + e.id}
              />
              <EventClan.Provider value={clan}>
                {e.format === "wheel" ? (
                  <Wheel audible={user.sound} event={e} save={save} />
                ) : (
                  <Board audible={user.sound} event={e} save={save} />
                )}
              </EventClan.Provider>
            </>
          ) : (
            <Home events={events} page={id ? "inicio" : page || "inicio"} />
          )}
        </main>
      </Notifications>
      {page === "inicio" && <Footer />}
    </div>
  );
}
function Router() {
  const [hash, set] = useState(location.hash);
  useEffect(() => {
    // New hash entries have no state. Traversing history restores their marker.
    function mark(hasPrevious: boolean) {
      if (history.state?.kibaBack === undefined)
        history.replaceState({ ...history.state, kibaBack: hasPrevious }, "");
    }
    mark(false);
    const change = () => {
      mark(true);
      set(location.hash);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const [page, token, tab] = hash.slice(1).split("/");
  if (page === "clan")
    return (
      <Landing
        identity={firebase}
        page={page}
        clanId={token ?? ""}
        filter={tab ?? ""}
      />
    );
  if (["", "portada", "explorar", "guia"].includes(page))
    return <Landing identity={firebase} page={page} filter={token ?? ""} />;
  if (page === "ejemplo")
    return <Landing identity={firebase} page="explorar" filter="todos" />;
  if (page === "ver")
    return (
      <Spectator
        key={"live/" + token}
        token={token ?? ""}
        subscribe={subscribe}
        roster={tab === "participantes"}
      />
    );
  return (
    <Gate identity={firebase}>
      {(session) => <App key={session.uid} session={session} route={hash} />}
    </Gate>
  );
}
createRoot(document.getElementById("root")!).render(<Router />);
