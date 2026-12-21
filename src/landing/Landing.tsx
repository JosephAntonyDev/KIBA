import { Notifications } from "../community/Notifications";
import { invitations, type Invitations } from "../community/invitations";
import { Header } from "../shared/Header";
import { apiClient } from "../shared/http";
import { communityApi } from "../community/api";
import { coverUrl } from "../events/manage";
import type { Settings } from "../community/repository";
import { PublicClan } from "./PublicClan";
import { useEffect, useState, useRef } from "react";
import { ArrowRight, Plus, LogIn, Menu, X } from "lucide-react";
import { Action } from "../shared/Action";
import type { Identity } from "../auth/ports";
import { Footer } from "./Footer";
import { Showcase } from "./Showcase";
import { Guide } from "./Guide";
import "./landing.css";
import "./showcase.css";

const links = [
  ["portada", "Inicio"],
  ["guia", "Cómo funciona"],
  ["explorar", "Eventos"],
] as const;
function Navigation({
  identity,
  section,
}: {
  identity: Identity;
  section: string;
}) {
  const [signedIn, set] = useState<Invitations>();
  const [profile, show] = useState<Settings>();
  const [failed, warn] = useState(false);
  const directory = section === "explorar" || section === "clan";
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let active = true;
    let uid: string | undefined;
    const stop = identity.observe((session) => {
      uid = session?.uid;
      set(session ? invitations(apiClient(session)) : undefined);
      show(undefined);
      if (session && directory)
        void communityApi(apiClient(session))
          .profile()
          .then((result) => {
            if (active && uid === session.uid) show(result.data);
          })
          .catch(() => {});
    });
    return () => {
      active = false;
      stop();
    };
  }, [identity, directory]);
  if (signedIn && directory)
    return (
      <div
        style={
          {
            "--profile-cover":
              "url(" + coverUrl(profile?.banner ?? "ronin") + ")",
          } as React.CSSProperties
        }
      >
        <Notifications api={signedIn}>
          <Header
            page="explorar"
            avatar={profile?.avatar ?? "ronin"}
            username={profile?.username ?? ""}
            logout={async () => {
              try {
                await identity.logout();
                location.hash = "portada";
              } catch {
                warn(true);
              }
            }}
          />
        </Notifications>
        {failed && (
          <p role="alert">No se pudo cerrar la sesión. Inténtalo de nuevo.</p>
        )}
      </div>
    );
  const navigation = (
    <nav aria-label="Secciones de KIBA">
      {links.map(([id, title]) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={section === id ? "location" : undefined}
          onClick={() => menu.current?.close()}
        >
          {title}
        </a>
      ))}
    </nav>
  );
  return (
    <header>
      <div className="wrap welcomeBar">
        <a className="brand" href="#portada">
          <img src="/kiba.svg" alt="" width="43" height="40" />
          KIBA
        </a>
        {navigation}
        <Action href="#inicio" variant="secondary">
          {signedIn ? "Mis eventos" : "Iniciar sesión"}
          {signedIn ? <ArrowRight /> : <LogIn />}
        </Action>
        <button
          className="menuTrigger"
          aria-label="Abrir menú"
          onClick={() => menu.current?.showModal()}
        >
          <Menu />
        </button>
        <dialog
          ref={menu}
          className="drawer guestMenu"
          aria-label="Menú de portada"
          onClick={(e) => {
            if (e.target === menu.current) menu.current?.close();
          }}
        >
          <div>
            <div className="spread">
              <h2>Menú</h2>
              <button
                aria-label="Cerrar menú"
                onClick={() => menu.current?.close()}
              >
                <X />
              </button>
            </div>
            {navigation}
          </div>
        </dialog>
      </div>
    </header>
  );
}
export function Landing({
  identity,
  page,
  filter,
  clanId,
}: {
  identity: Identity;
  page: string;
  filter: string;
  clanId?: string;
}) {
  const section = page || "portada";
  useEffect(() => {
    if (section === "clan") return;
    const target = document.getElementById(
      section === "explorar" ? "portada" : section,
    );
    target?.scrollIntoView({ block: "start" });
    if (section === "guia")
      document.getElementById("guideTitle")?.focus({ preventScroll: true });
  }, [section, filter]);
  return (
    <div className="welcome pageWithFooter" id="portada">
      <Navigation identity={identity} section={section} />
      <main>
        {clanId !== undefined ? (
          <PublicClan key={clanId} id={clanId} filter={filter} />
        ) : section === "explorar" ? (
          <Showcase filter={filter} />
        ) : (
          <>
            <section className="welcomeHero">
              <img
                src="/ronin.webp"
                srcSet="/ronin-small.webp 1152w, /ronin.webp 2172w"
                sizes="(max-width: 760px) min(100vw, 380px), (max-width: 1100px) 1120px, 120vw"
                alt=""
                fetchPriority="high"
                width="2172"
                height="724"
              />
              <div className="wrap">
                <h1>
                  Tu clan.
                  <br />
                  <em>Tu arena.</em>
                </h1>
                <p>
                  Organiza torneos y sorteos para hasta 50 jugadores. Comparte
                  los resultados en vivo con tu clan.
                </p>
                <div>
                  <Action href="#explorar/torneos">
                    Ver torneos <ArrowRight />
                  </Action>
                  <Action variant="secondary" href="#crear">
                    <Plus />
                    Crear evento
                  </Action>
                </div>
              </div>
            </section>
            <Guide />
            <Showcase key="recent" filter="todos" preview />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
