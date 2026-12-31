import "@fontsource-variable/inter/index.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/barlow-condensed/latin-900-italic.css";
import "./brand/theme.css";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { useMyClan, useSession, SessionProvider } from "./app/session";
import { Shell } from "./app/Shell";
import { Front } from "./landing/Front";
import { Loader } from "./shared/Feedback";

// La portada llega primero. Cada sección carga su código al abrirse.
const Ranking = lazy(() =>
  import("./ranking/Ranking").then((m) => ({ default: m.Ranking })),
);
const Games = lazy(() =>
  import("./games/Games").then((m) => ({ default: m.Games })),
);
const GamePage = lazy(() =>
  import("./games/GamePage").then((m) => ({ default: m.GamePage })),
);
const Showcase = lazy(() =>
  import("./landing/Showcase").then((m) => ({ default: m.Showcase })),
);
const PublicProfile = lazy(() => import("./community/PublicProfile"));
const ClanView = lazy(() =>
  import("./community/ClanView").then((m) => ({ default: m.ClanView })),
);
const Spectator = lazy(() =>
  import("./sharing/Spectator").then((m) => ({ default: m.Spectator })),
);
const Private = lazy(() =>
  import("./app/Private").then((m) => ({ default: m.Private })),
);

const titles: Record<string, string> = {
  ranking: "Ranking de clanes",
  juegos: "Juegos",
  juego: "Juegos",
  explorar: "Eventos públicos",
  clan: "Clan",
  ver: "En vivo",
  inicio: "Mis eventos",
  torneos: "Mis torneos",
  sorteos: "Mis sorteos",
  historial: "Historial de ganadores",
  perfil: "Mi perfil",
  usuario: "Perfil de jugador",
  duelo: "Mi duelo",
  ajustes: "Ajustes",
  clanes: "Mis clanes",
  "nuevo-clan": "Crear clan",
  "editar-clan": "Editar clan",
  crear: "Crear evento",
  editar: "Editar evento",
  participantes: "Participantes",
};
function Page({ route }: { route: string }) {
  const { session, account } = useSession();
  const { clans } = useMyClan();
  const [page = "", id = "", extra = "", more = ""] = route.split("/");
  switch (page) {
    case "":
    case "portada":
    case "guia":
      return (
        <Shell page={page || "portada"} footer>
          <Front guide={page === "guia"} />
        </Shell>
      );
    case "ranking":
      return (
        <Shell page="ranking" footer>
          <Ranking season={id} game={extra} page={Number(more) || 1} />
        </Shell>
      );
    case "juegos":
      return (
        <Shell page="juegos" footer>
          <Games favorites={id === "favoritos"} />
        </Shell>
      );
    case "juego":
      return (
        <Shell page="juegos" footer>
          <GamePage key={id} id={id} />
        </Shell>
      );
    case "explorar":
    case "ejemplo":
      return (
        <Shell page="explorar" footer>
          <main>
            <Showcase filter={id} />
          </main>
        </Shell>
      );
    case "usuario":
      return (
        <Shell page="usuario" footer>
          <PublicProfile key={id} username={id} />
        </Shell>
      );
    case "clan":
      return (
        <Shell
          page={clans.some((c) => c.id === id) ? "mi-clan" : "ranking"}
          footer
        >
          {/* Al entrar o salir de la cuenta cambia lo que se puede ver. */}
          <ClanView key={id + session?.uid} id={id} />
        </Shell>
      );
    case "ver":
      // Solo la colección autenticada acredita al organizador.
      if (
        account?.events.some(
          (event) =>
            event.id === id && event.owned && event.visibility === "public",
        )
      )
        return (
          <Private
            page={extra === "participantes" ? "participantes" : "evento"}
            id={id}
            extra=""
          />
        );
      return (
        <Shell page="explorar" footer>
          <Spectator key={id} token={id} roster={extra === "participantes"} />
        </Shell>
      );
    default:
      return <Private page={page} id={id} extra={extra} />;
  }
}
/** Al cambiar de página se sube al inicio y el foco pasa al contenido. */
function useArrival(route: string) {
  const first = useRef(true);
  const [page] = route.split("/");
  // Los filtros del ranking y de eventos cambian el enlace, no la página.
  const place = ["ranking", "explorar"].includes(page) ? page : route;
  useEffect(() => {
    document.title = (titles[page] ? titles[page] + " | " : "") + "KIBA";
  }, [page]);
  useEffect(() => {
    if (page === "guia") return;
    window.scrollTo(0, 0);
    if (!first.current)
      document.getElementById("contenido")?.focus({ preventScroll: true });
    first.current = false;
  }, [place]);
}
function Router() {
  const [hash, set] = useState(location.hash);
  useEffect(() => {
    // Las entradas nuevas no tienen marca. Al recorrer el historial se recupera.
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
  const route = hash.slice(1);
  useArrival(route);
  return (
    <Suspense
      fallback={
        <div className="syncState">
          <Loader label="Abriendo…" />
        </div>
      }
    >
      <Page route={route} />
    </Suspense>
  );
}
createRoot(document.getElementById("root")!).render(
  <SessionProvider>
    <Router />
  </SessionProvider>,
);
