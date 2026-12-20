import { House, Trophy, Gift, History, Plus } from "lucide-react";
const links = [
  ["Inicio", House],
  ["Torneos", Trophy],
  ["Sorteos", Gift],
  ["Historial", History],
] as const;
export function Header({ page }: { page: string }) {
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
              href={"#" + name.toLowerCase()}
              aria-current={page === name.toLowerCase() ? "page" : undefined}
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
        <details className="profile">
          <summary aria-label="Mi perfil">
            <span />
          </summary>
          <aside>
            Rōnin <small>Organizador · Perfil local</small>
          </aside>
        </details>
      </div>
    </header>
  );
}
