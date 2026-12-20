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
  const [page = "inicio", id] = route.slice(1).split("/");
  const e = events.find((e) => e.id === id);
  function save(next: Competition) {
    const data = updateEvents(events, next);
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
    <>
      <Header
        page={
          e ? (e.format === "wheel" ? "sorteos" : "torneos") : page || "inicio"
        }
      />
      <main className="wrap" key={route}>
        {error && (
          <strong role="alert">
            No se pudo guardar. Revisa el almacenamiento del navegador.
          </strong>
        )}
        {page === "crear" ? (
          <Create save={save} />
        ) : page === "historial" ? (
          <History events={events} />
        ) : e ? (
          <>
            <Back />
            <Status event={e} />
            <h2>{e.title}</h2>
            <Meta event={e} />
            {e.format === "wheel" ? (
              <Wheel event={e} save={save} random={random32} />
            ) : (
              <Board event={e} save={save} />
            )}
          </>
        ) : (
          <Home events={events} page={page || "inicio"} />
        )}
      </main>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
try {
  browserStore.load();
  root.render(<App store={browserStore} />);
} catch {
  root.render(<p>Activa el almacenamiento local y vuelve a cargar KIBA.</p>);
}
