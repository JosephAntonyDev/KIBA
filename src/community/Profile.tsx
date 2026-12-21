import { EmptyState } from "../shared/EmptyState";
import { UsernameField } from "./Username";
import { ArtGallery } from "../shared/ArtGallery";
import { portraitGroups } from "../shared/artwork";
import { portraits, covers, preset } from "../shared/artwork";
import { CoverPicker } from "../events/CoverPicker";
import { ZoomImage } from "../shared/ZoomImage";
import { Action } from "../shared/Action";
import { coverUrl } from "../events/manage";
import { useState } from "react";
import {
  Plus,
  Settings,
  ChevronRight,
  Pencil,
  Star,
  Users,
  History,
} from "lucide-react";
import { games } from "../games/library";
import type { Competition } from "../events/model";
import { Status } from "../shared/ui";
import type { Account } from "./account";

export function Profile({
  user,
  update,
  events,
}: Account & { events: Competition[] }) {
  const [editing, set] = useState(false);
  const [avatar, pick] = useState(user.avatar);
  const saved = games.filter((g) => user.favorites.includes(g.id));
  return (
    <>
      <h2>Mi perfil</h2>
      <section className="panel identity">
        <ZoomImage
          className="profileBanner"
          src={coverUrl(user.banner ?? "ronin")}
          title="Portada de perfil"
        />
        <div className="identityInfo">
          <div className="line">
            <ZoomImage
              compact
              className="avatar"
              src={coverUrl(editing ? avatar : user.avatar)}
              title={"Foto de perfil de " + user.alias}
            />
            <div>
              <h3>{user.alias}</h3>
              <small className="username">@{user.username}</small>
              <p>{user.bio}</p>
            </div>
          </div>
          <div className="line">
            <button
              onClick={() => {
                pick(user.avatar);
                set(!editing);
              }}
            >
              <Pencil />
              {editing ? "Cancelar" : "Editar perfil"}
            </button>
            <Action href="#ajustes" className="prefs" variant="secondary">
              <Settings />
              Ajustes
            </Action>
          </div>
        </div>
      </section>
      {editing && (
        <form
          className="panel"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            if (
              await update({
                ...user,
                username: String(data.get("username")),
                alias: String(data.get("alias")).trim() || user.alias,
                bio: String(data.get("bio")).trim(),
                avatar,
                banner: preset(covers, data.get("cover"), "ronin"),
              })
            )
              set(false);
          }}
        >
          <UsernameField initial={user.username} />
          <label>
            Alias
            <input
              required
              name="alias"
              placeholder="Ej. Rōnin"
              maxLength={28}
              defaultValue={user.alias}
            />
          </label>
          <label>
            Sobre mí
            <input
              name="bio"
              placeholder="Ej. Juego de jungla y organizo torneos los viernes."
              maxLength={120}
              defaultValue={user.bio}
            />
          </label>
          <fieldset className="avatarPicker">
            <legend>
              Foto de perfil <span>· {portraits[avatar]}</span>
            </legend>
            <ArtGallery
              kind="portrait"
              label="Foto de perfil"
              groups={portraitGroups}
              value={avatar}
              pick={pick}
            />
          </fieldset>
          <CoverPicker
            initial={user.banner ?? "ronin"}
            label="Portada de perfil"
          />
          <Action>Guardar cambios</Action>
        </form>
      )}
      <div className="shortcuts">
        {(
          [
            ["clanes", "Mis clanes", Users, user.clans.length],
            ["juegos/favoritos", "Favoritos", Star, saved.length],
            [
              "historial",
              "Resultados",
              History,
              events.reduce((n, e) => n + e.awards.length, 0),
            ],
          ] as const
        ).map(([path, title, Icon, total]) => (
          <a key={path} href={"#" + path}>
            <Icon />
            <strong>{total}</strong>
            {title}
          </a>
        ))}
      </div>
      <section className="panel myEvents">
        <div className="spread">
          <h3>Mis eventos</h3>
          <Action href="#crear">
            <Plus /> Crear
          </Action>
        </div>
        {!events.length && (
          <EmptyState
            icon={History}
            title="Aún no has creado eventos"
            description="Aquí aparecerán tus torneos y sorteos."
          />
        )}
        {events.map((e) => (
          <a key={e.id} href={"#evento/" + e.id}>
            <img src={coverUrl(e.cover)} alt="" />
            <div>
              <strong>{e.title}</strong>
              <small>{e.game}</small>
            </div>
            <Status event={e} />
            <ChevronRight />
          </a>
        ))}
      </section>
    </>
  );
}
