import { useState } from "react";
import { Pencil, Star, Users, History } from "lucide-react";
import { games } from "../games/library";
import type { Competition } from "../events/model";
import { status } from "../shared/ui";
import type { Account } from "./account";
import { SoundButton } from "../shared/SoundButton";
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
        <div className="line">
          <img className="avatar" src={"/" + user.avatar + ".webp"} alt="" />
          <div>
            <h3>{user.alias}</h3>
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
          <SoundButton user={user} update={update} />
        </div>
      </section>
      {editing && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            if (
              update({
                ...user,
                alias: String(data.get("alias")).trim() || user.alias,
                bio: String(data.get("bio")).trim(),
                avatar,
              })
            )
              set(false);
          }}
        >
          <label>
            Alias
            <input
              required
              name="alias"
              maxLength={28}
              defaultValue={user.alias}
            />
          </label>
          <label>
            Sobre mí
            <input name="bio" maxLength={120} defaultValue={user.bio} />
          </label>
          <div className="line portraits">
            {["ronin", "shadow", "dragon", "gold"].map((a) => (
              <button
                type="button"
                key={a}
                aria-label={"Avatar " + a}
                aria-pressed={avatar === a}
                onClick={() => pick(a)}
              >
                <img className="avatar" src={"/" + a + ".webp"} alt="" />
              </button>
            ))}
          </div>
          <button className="primary">Guardar cambios</button>
        </form>
      )}
      <div className="clans">
        <a className="panel" href="#clanes">
          <h3>
            <Users /> Mis clanes · {user.clans.length}
          </h3>
          <small>{user.clans.map((c) => c.name).join(" · ")}</small>
        </a>
        <a className="panel" href="#juegos">
          <h3>
            <Star /> Favoritos · {saved.length}
          </h3>
          <small>
            {saved.map((g) => g.name).join(" · ") ||
              "Marca una estrella en Juegos"}
          </small>
        </a>
        <a className="panel" href="#historial">
          <h3>
            <History /> Historial
          </h3>
          <small>
            {events.reduce((n, e) => n + e.awards.length, 0)} resultados
            guardados
          </small>
        </a>
      </div>
      <section className="panel">
        <h3>Mis eventos · {events.length}</h3>
        {events.map((e) => (
          <a className="spread" key={e.id} href={"#evento/" + e.id}>
            {e.title}
            <small>{status(e)}</small>
          </a>
        ))}
      </section>
      <p>Perfil local · Los datos se guardan en este navegador.</p>
    </>
  );
}
