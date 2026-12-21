import { NotificationBell } from "../community/Bell";
import { Action } from "../shared/Action";
import { useRef } from "react";
import {
  Menu,
  LogOut,
  X,
  Settings,
  House,
  Compass,
  Trophy,
  Gift,
  History,
  Plus,
  Gamepad2,
  Shield,
} from "lucide-react";
const links = [
  ["Inicio", House],
  ["Explorar", Compass],
  ["Torneos", Trophy],
  ["Sorteos", Gift],
  ["Juegos", Gamepad2],
  ["Mis clanes", Shield],
  ["Historial", History],
  ["Ajustes", Settings],
] as const;
export function Header({
  page,
  avatar,
  username,
  logout,
}: {
  page: string;
  avatar: string;
  username: string;
  logout: () => void;
}) {
  const menu = useRef<HTMLDialogElement>(null);
  const photo = <img className="avatar" src={"/" + avatar + ".webp"} alt="" />;
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="#inicio">
          <img src="/kiba.svg" alt="" />
          KIBA
        </a>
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
            <div className="spread">
              <h2>Menú</h2>
              <button
                aria-label="Cerrar menú"
                onClick={() => menu.current?.close()}
              >
                <X />
              </button>
            </div>
            <a href="#perfil" className="accountLink">
              {photo}
              <span>
                Mi perfil
                {username && <small className="username">@{username}</small>}
              </span>
            </a>
            <nav>
              {links.map(([name, Icon]) => (
                <a
                  key={name}
                  href={
                    "#" +
                    (name === "Mis clanes" ? "clanes" : name.toLowerCase())
                  }
                  aria-current={
                    page ===
                    (name === "Mis clanes" ? "clanes" : name.toLowerCase())
                      ? "page"
                      : undefined
                  }
                >
                  <Icon />
                  {name}
                </a>
              ))}
            </nav>
            <button
              className="drawerLogout"
              onClick={() => {
                menu.current?.close();
                logout();
              }}
            >
              <LogOut /> Cerrar sesión
            </button>
          </div>
        </dialog>
        <Action href="#crear" aria-label="Crear evento">
          <Plus />
          <span>
            Crear<span className="createLabel"> evento</span>
          </span>
        </Action>
        <NotificationBell />
        <button
          className="opener"
          aria-label="Abrir menú"
          onClick={() => menu.current?.showModal()}
        >
          {photo}
          <Menu />
        </button>
      </div>
    </header>
  );
}
