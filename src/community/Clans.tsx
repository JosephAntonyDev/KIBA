import { covers, logos, preset } from "../shared/artwork";
import { ZoomImage } from "../shared/ZoomImage";
import { CoverPicker } from "../events/CoverPicker";
import { coverUrl } from "../events/manage";
import { Action } from "../shared/Action";
import { useState } from "react";
import { Shield, Pencil, Plus, Users } from "lucide-react";
import { parseNames, validNames, type Account, type Clan } from "./account";
export function Clans({
  user,
  saveClan,
}: Pick<Account, "user"> & {
  saveClan: (clan: Clan) => Promise<boolean | undefined>;
}) {
  const [draft, set] = useState<Clan>();
  const [error, warn] = useState("");
  if (draft)
    return (
      <>
        <h2>{draft.id ? "Editar clan" : "Nuevo clan"}</h2>
        <form
          className="panel"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const name = String(data.get("name")).trim();
            const members = parseNames(String(data.get("members")));
            if (
              !name ||
              user.clans.some(
                (c) =>
                  c.id !== draft.id &&
                  c.name.toLowerCase() === name.toLowerCase(),
              )
            )
              return warn("Elige un nombre de clan único.");
            if (!validNames(members) || !members.length || members.length > 50)
              return warn(
                "Escribe entre 1 y 50 nombres únicos de hasta 28 caracteres.",
              );
            const clan = {
              name,
              members,
              cover: preset(covers, data.get("cover"), "dragon"),
              logo: preset(logos, data.get("logo"), "kiba"),
              id: draft.id,
            };
            if (await saveClan(clan)) set(undefined);
          }}
        >
          <label>
            Nombre del clan
            <input
              name="name"
              placeholder="Ej. Lobos de la noche"
              defaultValue={draft.name}
              maxLength={35}
              required
            />
          </label>
          <div className="clanArt">
            <CoverPicker
              initial={draft.cover ?? "dragon"}
              label="Fondo del clan"
            />
            <CoverPicker
              logo
              initial={draft.logo ?? "kiba"}
              label="Logo del clan"
            />
          </div>
          <label>
            Integrantes
            <textarea
              name="members"
              rows={8}
              required
              defaultValue={draft.members.join("\n")}
              placeholder="Uno por línea o separados por comas"
            />
          </label>
          {error && <strong role="alert">{error}</strong>}
          <div className="line">
            <Action>Guardar clan</Action>
            <button type="button" onClick={() => set(undefined)}>
              Cancelar
            </button>
          </div>
        </form>
      </>
    );
  return (
    <>
      <div className="spread">
        <h2>Mis clanes</h2>
        <Action
          onClick={() => {
            warn("");
            set({ id: "", name: "", members: [] });
          }}
        >
          <Plus />
          Nuevo clan
        </Action>
      </div>
      {!user.clans.length && (
        <section className="panel emptyClans">
          <Shield />
          <h3>Aún no formas parte de un clan</h3>
          <p>Cuando crees un clan o te unas a uno, aparecerá aquí.</p>
        </section>
      )}
      <div className="clans">
        {user.clans.map((c) => (
          <article
            key={c.id}
            className="panel"
            style={
              {
                "--clan-art": "url(" + coverUrl(c.cover ?? "dragon") + ")",
              } as React.CSSProperties
            }
          >
            <div className="line">
              <ZoomImage
                compact
                className="clanLogo"
                src={coverUrl(c.logo ?? "kiba")}
                title={"Logo de " + c.name}
              />
              <h3>{c.name}</h3>
            </div>
            <details>
              <summary>
                <Users /> {c.members.length} integrantes
              </summary>
              <p>{c.members.join(" · ")}</p>
            </details>
            <div className="line">
              <Action href={"#crear/clan/" + c.id}>Crear evento</Action>
              <button
                onClick={() => {
                  warn("");
                  set(c);
                }}
              >
                <Pencil />
                Editar
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
