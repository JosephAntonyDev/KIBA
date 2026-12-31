import { Emblem } from "../brand/Emblem";
import { sections } from "./Header";
import { useMyClan } from "./session";

/** Navegación al alcance del pulgar. Solo se muestra en pantallas angostas. */
export function TabBar({ page }: { page: string }) {
  const { clan, href } = useMyClan();
  return (
    <nav className="tabBar" aria-label="Accesos rápidos">
      {sections.map(([id, title, Icon]) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={page === id ? "page" : undefined}
        >
          <Icon />
          {title}
        </a>
      ))}
      <a href={href} aria-current={page === "mi-clan" ? "page" : undefined}>
        {clan ? (
          <Emblem name={clan.name} logo={clan.logo} size={24} />
        ) : (
          <span className="emblem blank" aria-hidden="true" />
        )}
        Mi clan
      </a>
    </nav>
  );
}
