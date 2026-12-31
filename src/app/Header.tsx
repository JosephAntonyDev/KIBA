import { useRef } from "react";
import {
  CalendarDays,
  CircleHelp,
  Compass,
  Gamepad2,
  Gift,
  History,
  House,
  LogIn,
  LogOut,
  Medal,
  Menu,
  Plus,
  Settings,
  Shield,
  Trophy,
  X,
} from "lucide-react";
import { Emblem } from "../brand/Emblem";
import { NotificationBell } from "../community/Bell";
import { coverUrl } from "../events/manage";
import { Action } from "../shared/Action";
import { useMyClan, useSession } from "./session";

export const sections = [
  ["portada", "Inicio", House],
  ["ranking", "Ranking", Medal],
  ["juegos", "Juegos", Gamepad2],
  ["explorar", "Eventos", Compass],
] as const;
const personal = [
  ["inicio", "Mis eventos", CalendarDays],
  ["torneos", "Mis torneos", Trophy],
  ["sorteos", "Mis sorteos", Gift],
  ["clanes", "Mis clanes", Shield],
  ["historial", "Historial", History],
] as const;

export function Brand() {
  return (
    <a className="brand" href="#portada" aria-label="KIBA, ir al inicio">
      <img src="/kiba.svg" alt="" width="43" height="40" />
      <span>KIBA</span>
    </a>
  );
}
export function Header({ page }: { page: string }) {
  const { session, account, logout } = useSession();
  const { clan, href } = useMyClan();
  const menu = useRef<HTMLDialogElement>(null);
  const user = account?.user;
  const link = ([id, title, Icon]: readonly [string, string, typeof House]) => (
    <a key={id} href={"#" + id} aria-current={page === id ? "page" : undefined}>
      <Icon />
      {title}
    </a>
  );
  return (
    <header className="topbar">
      <div className="wrap bar">
        <Brand />
        <nav className="mainNav" aria-label="Secciones">
          {sections.map(([id, title]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={page === id ? "page" : undefined}
            >
              {title}
            </a>
          ))}
        </nav>
        {session && (
          <a
            className="myClan"
            href={href}
            aria-current={page === "mi-clan" ? "page" : undefined}
          >
            {clan ? (
              <Emblem name={clan.name} logo={clan.logo} size={32} />
            ) : (
              <span className="emblem blank" aria-hidden="true" />
            )}
            Mi clan
          </a>
        )}
        <Action href="#crear" className="createEvent" aria-label="Crear evento">
          <Plus />
          <span>Crear evento</span>
        </Action>
        {session ? (
          <NotificationBell />
        ) : (
          session === null && (
            <Action href="#inicio" variant="secondary" className="signIn">
              <LogIn />
              <span>Entrar</span>
            </Action>
          )
        )}
        <button
          className="opener"
          aria-label="Abrir menú"
          onClick={() => menu.current?.showModal()}
        >
          {user && (
            <img
              className="avatar"
              src={coverUrl(user.avatar)}
              alt=""
              width="36"
              height="36"
            />
          )}
          <Menu />
        </button>
        <dialog
          ref={menu}
          className="drawer"
          aria-label="Menú"
          onClick={(e) => {
            if (e.target === menu.current || (e.target as Element).closest("a"))
              menu.current?.close();
          }}
        >
          <div>
            <div className="spread drawerTop">
              <h2>Menú</h2>
              <button
                aria-label="Cerrar menú"
                onClick={() => menu.current?.close()}
              >
                <X />
              </button>
            </div>
            {user && (
              <a href="#perfil" className="accountLink">
                <img
                  className="avatar"
                  src={coverUrl(user.avatar)}
                  alt=""
                  width="52"
                  height="52"
                />
                <span>
                  Mi perfil
                  {user.username && (
                    <small className="username">@{user.username}</small>
                  )}
                </span>
              </a>
            )}
            <nav aria-label="Menú completo">
              {link(["crear", "Crear evento", Plus])}
              {sections.map(link)}
              {link(["guia", "Cómo funciona", CircleHelp])}
              <hr />
              {personal.map(link)}
              {session && link(["ajustes", "Ajustes", Settings])}
            </nav>
            {session ? (
              <button
                className="drawerLogout"
                onClick={() => {
                  menu.current?.close();
                  void logout();
                }}
              >
                <LogOut /> Cerrar sesión
              </button>
            ) : (
              <Action href="#inicio" className="drawerLogin">
                <LogIn /> Iniciar sesión
              </Action>
            )}
          </div>
        </dialog>
      </div>
    </header>
  );
}
