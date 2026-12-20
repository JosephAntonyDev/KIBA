import {
  House,
  Trophy,
  Gift,
  History,
  Plus,
  Gamepad2,
  Shield,
} from "lucide-react";
const links = [
  ["Inicio", House],
  ["Torneos", Trophy],
  ["Sorteos", Gift],
  ["Juegos", Gamepad2],
  ["Mis clanes", Shield],
  ["Historial", History],
] as const;
export function Header({ page, avatar }: { page: string; avatar: string }) {
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="#inicio">
          <img src="/kiba.svg" alt="" />
          KIBA
        </a>
        <nav>
          {links.map(([name, Icon]) => (
            <a
              key={name}
              href={
                "#" + (name === "Mis clanes" ? "clanes" : name.toLowerCase())
              }
              aria-current={
                page === (name === "Mis clanes" ? "clanes" : name.toLowerCase())
                  ? "page"
                  : undefined
              }
            >
              <Icon />
              {name}
            </a>
          ))}
        </nav>
        <a className="primary" href="#crear">
          <Plus />
          Crear evento
        </a>
        <a href="#perfil" aria-label="Mi perfil" className="profile">
          <span
            style={{
              backgroundImage: "url(/" + avatar + ".webp)",
              backgroundPosition: avatar === "ronin" ? "66% 37%" : "center",
            }}
          />
        </a>
      </div>
    </header>
  );
}
