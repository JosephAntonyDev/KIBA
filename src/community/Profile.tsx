import { useState } from "react";
import {
  History,
  Pencil,
  Settings,
  Shield,
  Star,
  MessageCircle,
} from "lucide-react";
import { MyActivity } from "./PlayerActivity";
import { profileWhatsAppUrl } from "../sharing/api";
import "../sharing/sharing.css";
import { CoverPicker } from "../events/CoverPicker";
import { coverUrl } from "../events/manage";
import type { Competition } from "../events/model";
import { Action } from "../shared/Action";
import { ArtGallery } from "../shared/ArtGallery";
import { covers, portraitGroups, portraits, preset } from "../shared/artwork";
import { ZoomImage } from "../shared/ZoomImage";
import type { Account } from "./account";
import { UsernameField } from "./Username";
import "./community.css";

export function Profile({
  user,
  update,
  events,
}: Account & { events: Competition[] }) {
  const [editing, set] = useState(false);
  const [avatar, pick] = useState(user.avatar);
  return (
    <main className="wrap narrow publicPlayer myPlayer">
      <h1 className="visuallyHidden">Mi perfil</h1>
      <section className="identity">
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
              <h2>{user.alias}</h2>
              <small className="username">@{user.username}</small>
              <p>{user.bio}</p>
            </div>
          </div>
          <div className="profileActions">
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
            {!editing && user.username && (
              <Action
                className="whatsapp"
                target="_blank"
                rel="noopener noreferrer"
                href={profileWhatsAppUrl(user.username, location.origin)}
              >
                <MessageCircle />
                Compartir por WhatsApp
              </Action>
            )}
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
              Foto de perfil: <span>{portraits[avatar]}</span>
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
      {!editing && user.username && (
        <MyActivity key={user.username} username={user.username} />
      )}
      <nav className="shortcuts" aria-label="Lo mío">
        {(
          [
            ["clanes", "Mis clanes", Shield, user.clans.length],
            [
              "juegos/favoritos",
              "Juegos favoritos",
              Star,
              user.favorites.length,
            ],
            ["inicio", "Mis eventos", History, events.length],
          ] as const
        ).map(([path, title, Icon, total]) => (
          <a key={path} href={"#" + path}>
            <Icon />
            {title}
            <strong>{total}</strong>
          </a>
        ))}
      </nav>
    </main>
  );
}
