import { Plus, Shield } from "lucide-react";
import { Cloth } from "../brand/Cloth";
import { Action } from "../shared/Action";
import { plural } from "../shared/dates";
import { EmptyState } from "../shared/EmptyState";
import type { Clan } from "./account";
import { Inbox } from "./Inbox";
import "./clan.css";

export function MyClans({ clans }: { clans: Clan[] }) {
  return (
    <main className="wrap myClans">
      <div className="spread">
        <h1>Mis clanes</h1>
        <Action href="#nuevo-clan">
          <Plus />
          Crear clan
        </Action>
      </div>
      <Inbox />
      {clans.length ? (
        <ul className="standards">
          {clans.map((c, i) => (
            <li key={c.id}>
              <a href={"#clan/" + c.id}>
                <Cloth name={c.name} logo={c.logo} phase={i * 1.7} />
                <h2>{c.name}</h2>
                <p>
                  {c.coleader
                    ? "Eres colíder"
                    : c.joined
                      ? "Eres integrante"
                      : "Lo lideras"}
                  , {plural(c.members.length + (c.joined ? 0 : 1), "persona")}
                </p>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={Shield}
          title="Aún no formas parte de un clan"
          description="Crea el tuyo y su emblema saldrá de su nombre. También puedes abrir un clan del ranking y pedir unirte."
        >
          <Action href="#ranking" variant="secondary">
            Buscar clanes en el ranking
          </Action>
        </EmptyState>
      )}
    </main>
  );
}
