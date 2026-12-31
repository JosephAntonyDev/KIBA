import { useDeferredValue, useState } from "react";
import { Cloth } from "../brand/Cloth";
import { crest, hasLogo, normalizeName } from "../brand/crest";
import { Emblem } from "../brand/Emblem";
import { CoverPicker } from "../events/CoverPicker";
import { Action, Back } from "../shared/Action";
import { ArtGallery } from "../shared/ArtGallery";
import { covers, logoGroups, logos, preset } from "../shared/artwork";
import { parseNames, validNames, type Clan } from "./account";
import "./clan.css";

// «kiba» no es un logo: significa que se usa el emblema del nombre.
const { kiba: _, ...emblems } = logoGroups.Emblemas;
const choices = { ...logoGroups, Emblemas: emblems };

/** Crear o editar un clan con su estandarte a la vista mientras se escribe. */
export function ClanForm({
  clan,
  clans,
  saveClan,
}: {
  clan?: Clan;
  clans: Clan[];
  saveClan: (clan: Clan) => Promise<Clan | undefined>;
}) {
  const [name, write] = useState(clan?.name ?? "");
  const [logo, pick] = useState(clan?.logo ?? "kiba");
  const [error, warn] = useState("");
  const shown = useDeferredValue(name.trim());
  const own = hasLogo(logo);
  const { dye } = crest(shown);
  return (
    <main className="wrap clanForm">
      <Back fallback={clan ? "#clan/" + clan.id : "#clanes"} />
      <div className="clanFormGrid">
        <aside aria-label="Vista previa del estandarte">
          <Cloth name={shown} logo={own ? logo : undefined} />
          <div className="previewFacts" aria-live="polite">
            {shown ? (
              <>
                <Emblem name={shown} logo={logo} size={64} />
                <Emblem name={shown} logo={logo} size={36} />
                <p>
                  {own
                    ? "Se usará el logo que elegiste sobre tela " +
                      dye.name.toLowerCase() +
                      "."
                    : "Tela " +
                      dye.name.toLowerCase() +
                      ". Este nombre siempre da este emblema."}
                </p>
              </>
            ) : (
              <p>Escribe un nombre y verás aquí su emblema.</p>
            )}
          </div>
        </aside>
        <form
          className="panel"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const title = name.trim();
            const members = parseNames(String(data.get("members")));
            if (
              !title ||
              clans.some(
                (c) =>
                  !c.joined &&
                  c.id !== clan?.id &&
                  normalizeName(c.name) === normalizeName(title),
              )
            )
              return warn("Ya tienes un clan con ese nombre. Elige otro.");
            if (
              !validNames(members) ||
              (!clan && !members.length) ||
              members.length + (clan?.linked?.length ?? 0) > 50
            )
              return warn(
                "Escribe entre 1 y 50 nombres distintos, de hasta 28 caracteres cada uno.",
              );
            const saved = await saveClan({
              id: clan?.id ?? "",
              name: title,
              members,
              cover: preset(covers, data.get("cover"), "dragon"),
              logo: preset(logos, logo, "kiba"),
            });
            if (saved) location.hash = "clan/" + saved.id;
          }}
        >
          <h1>{clan ? "Editar clan" : "Crear clan"}</h1>
          <label>
            Nombre del clan
            <input
              name="name"
              placeholder="Lobos de la noche"
              value={name}
              onChange={(e) => {
                write(e.target.value);
                warn("");
              }}
              maxLength={35}
              autoComplete="off"
              required
            />
          </label>
          <fieldset className="logoChoice">
            <legend>Emblema</legend>
            <div className="tabs">
              <button
                type="button"
                aria-pressed={!own}
                onClick={() => pick("kiba")}
              >
                El de su nombre
              </button>
              <button
                type="button"
                aria-pressed={own}
                onClick={() => !own && pick("avatars/tiger")}
              >
                Elegir un logo
              </button>
            </div>
            {own && (
              <ArtGallery
                label="Logo del clan"
                kind="logo"
                groups={choices}
                value={logo}
                pick={pick}
              />
            )}
          </fieldset>
          <label>
            Integrantes
            <textarea
              name="members"
              rows={6}
              required={!clan}
              defaultValue={clan?.members
                .filter((n) => !clan.linked?.includes(n))
                .join("\n")}
              placeholder={"Akira\nNeko\nRaiden"}
            />
            <small>
              Uno por línea o separados por comas. Después podrás invitar a
              quienes tengan cuenta.
            </small>
          </label>
          {!!clan?.linked?.length && (
            <small>Con cuenta vinculada: {clan.linked.join(", ")}</small>
          )}
          <details>
            <summary>Fondo de la página</summary>
            <CoverPicker
              initial={clan?.cover ?? "dragon"}
              label="Fondo del clan"
            />
          </details>
          {error && <strong role="alert">{error}</strong>}
          <Action>{clan ? "Guardar clan" : "Crear clan"}</Action>
        </form>
      </div>
    </main>
  );
}
