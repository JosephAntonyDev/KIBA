import { ZoomImage } from "../shared/ZoomImage";
import { CoverPicker } from "../events/CoverPicker";
import { coverUrl } from "../events/manage";
import { Action } from "../shared/Action";
import { useState } from "react";
import { Pencil, Plus, Users } from "lucide-react";
import { parseNames, validNames, type Account, type Clan } from "./account";
export function Clans({ user, update }: Account) {
  const [draft, set] = useState<Clan>();
  const [error, warn] = useState("");
  if (draft)
    return (
      <>
        <h2>{draft.id ? "Editar clan" : "Nuevo clan"}</h2>
        <form
          className="panel"
          onSubmit={(event) => {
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
            if (!data.has("cover") || !data.has("logo"))
              return warn("Espera a que se carguen las imágenes.");
            const clan = {
              name,
              members,
              cover: String(data.get("cover")),
              logo: String(data.get("logo")),
              id: draft.id || crypto.randomUUID(),
            };
            if (
              update({
                ...user,
                clans: draft.id
                  ? user.clans.map((c) => (c.id === draft.id ? clan : c))
                  : [clan, ...user.clans],
              })
            )
              set(undefined);
            else
              warn(
                "No se pudo guardar. Revisa el espacio disponible en tu navegador.",
              );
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
