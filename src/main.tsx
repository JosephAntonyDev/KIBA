import { EventClan } from "./events/EventClan";
import { Edit } from "./events/Edit";
import { coverUrl } from "./events/manage";
import { Pencil } from "lucide-react";
import { Participants } from "./events/Participants";
import { Users, ChevronRight } from "lucide-react";
import { Profile } from "./community/Profile";
import { Clans } from "./community/Clans";
import {
  loadProfile,
  storeProfile,
  type Profile as User,
} from "./community/account";
import { Catalog } from "./games/Catalog";
import { SoundButton } from "./shared/SoundButton";
import { useEffect, useState } from "react";
import { updateEvents } from "./events/application";
import { createRoot } from "react-dom/client";
import { Header } from "./shared/Header";
import { Back, Meta, Status } from "./shared/ui";
import { Home } from "./events/Home";
import { Create } from "./events/Create";
import { History } from "./events/History";
import { Board } from "./tournament/Board";
import { Wheel } from "./raffle/Wheel";
import { browserStore, random32 } from "./events/browser";
import type { Competition, EventStore } from "./events/model";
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
function App({ store }: { store: EventStore }) {
  const [events, update] = useState(() => store.load());
  const [error, warn] = useState(false);
  const [route, go] = useState(location.hash);
  useEffect(() => {
    function change() {
      go(location.hash);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const [user, setUser] = useState(loadProfile);
  const account = {
    user,
    update: (next: User) => {
      try {
        storeProfile(next);
        setUser(next);
        warn(false);
        return true;
      } catch {
        warn(true);
        return false;
      }
    },
  };
  const [page = "inicio", id, clanId] = route.slice(1).split("/");
  const e = ["evento", "editar", "participantes"].includes(page)
    ? events.find((e) => e.id === id)
    : undefined;
  const clan =
    e &&
    user.clans.find((c) => (e.clanId ? c.id === e.clanId : c.name === e.clan));
  function save(next: Competition) {
    return persist(updateEvents(events, next));
  }
  function persist(data: Competition[]) {
    try {
      store.save(data);
      update(data);
      warn(false);
      return true;
    } catch {
      warn(true);
      return false;
    }
  }
  return (
    <div
      style={
        {
          "--profile-cover": "url(" + coverUrl(user.banner ?? "ronin") + ")",
        } as React.CSSProperties
      }
    >
      <Header
        key={"nav" + route}
        avatar={user.avatar}
        page={
          e ? (e.format === "wheel" ? "sorteos" : "torneos") : page || "inicio"
        }
      />
      <main className={e ? "wrap arena" : "wrap"} key={route}>
        {error && (
          <strong role="alert">
            No se pudo guardar. Revisa el almacenamiento del navegador.
          </strong>
        )}
        {page === "ajustes" ? (
          <>
            <Back profile />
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
              <h3>Datos de prueba</h3>
              <p>
                Los eventos, clanes y preferencias se guardan en este navegador
                hasta que se publique una versión nueva.
              </p>
            </section>
          </>
        ) : page === "juegos" ? (
          <Catalog {...account} />
        ) : page === "clanes" ? (
          <Clans {...account} />
        ) : page === "perfil" ? (
          <Profile {...account} events={events} />
        ) : page === "crear" ? (
          <Create save={save} clans={user.clans} initial={id} clanId={clanId} />
        ) : page === "historial" ? (
          <History events={events} />
        ) : e && page === "editar" ? (
          <Edit
            event={e}
            save={save}
            remove={() =>
              !!e.owned && persist(events.filter((x) => x.id !== e.id))
            }
          />
        ) : e && page === "participantes" ? (
          <Participants event={e} save={save} />
        ) : e ? (
          <>
            <div className="spread eventControls">
              <Back />
              {e.owned && (
                <Action variant="secondary" href={"#editar/" + e.id}>
                  <Pencil />
                  Editar evento
                </Action>
              )}
            </div>
            <section
              className="eventBanner"
              style={
                {
                  "--event-cover": "url(" + coverUrl(e.cover) + ")",
                } as React.CSSProperties
              }
            >
              <div>
                <Status event={e} />
                <h2>{e.title}</h2>
                <Meta event={clan ? { ...e, clan: clan.name } : e} hideCount />
              </div>
              <a href={"#participantes/" + e.id}>
                <Users />
                {e.players.length} participantes
                <ChevronRight />
              </a>
            </section>
            <EventClan.Provider value={clan}>
              {e.format === "wheel" ? (
                <Wheel
                  audible={user.sound}
                  event={e}
                  save={save}
                  random={random32}
                />
              ) : (
                <Board audible={user.sound} event={e} save={save} />
              )}
            </EventClan.Provider>
          </>
        ) : (
          <Home events={events} page={id ? "inicio" : page || "inicio"} />
        )}
      </main>
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
try {
  browserStore.load();
  root.render(<App store={browserStore} />);
} catch {
  root.render(<p>Activa el almacenamiento local y vuelve a cargar KIBA.</p>);
}
